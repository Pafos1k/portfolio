import RAPIER from "@dimforge/rapier3d-compat";

const ready = RAPIER.init();
const unit = 100;
const zero = { x: 0, y: 0, z: 0 };

/** Three rope links and a spherical card joint, matching the reference's rig. */
export async function createBadgePhysics(
  scene: HTMLElement,
  body: HTMLElement,
  card: HTMLElement,
  drawCord: (points: { x: number; y: number }[]) => void,
  mobileStageHeight?: number,
) {
  await ready;
  let world: RAPIER.World;
  let badge: RAPIER.RigidBody;
  let links: RAPIER.RigidBody[] = [];
  let active = false,
    dragging = false,
    frame = 0,
    previous = 0,
    accumulator = 0;
  let target = { ...zero },
    offset = { ...zero },
    releaseVelocity = { ...zero };
  let anchorHeight = 0,
    attachmentHeight = 0,
    ropeLength = 0;
  let width = 0,
    height = 0;
  const build = () => {
    world?.free();
    width = scene.clientWidth;
    height = mobileStageHeight ?? scene.clientHeight;
    world = new RAPIER.World({ x: 0, y: -55, z: 0 });
    world.timestep = 1 / 120;
    world.numSolverIterations = 12;
    const anchorY = (height / 2 + 35) / unit;
    const attachY = (card.offsetHeight / 2 + 70) / unit;
    const length = Math.max(0.25, (anchorY - attachY) / 3);
    anchorHeight = anchorY;
    attachmentHeight = attachY;
    ropeLength = length * 3;
    const anchor = world.createRigidBody(
      RAPIER.RigidBodyDesc.fixed().setTranslation(0, anchorY, 0),
    );
    links = [anchor];
    for (let i = 1; i <= 3; i++) {
      const link = world.createRigidBody(
        RAPIER.RigidBodyDesc.dynamic()
          .setTranslation(0, anchorY - length * i, 0)
          .setLinearDamping(2.8)
          .setAngularDamping(3),
      );
      world.createCollider(
        RAPIER.ColliderDesc.ball(0.1).setMass(0.12).setCollisionGroups(0),
        link,
      );
      world.createImpulseJoint(
        RAPIER.JointData.rope(length, zero, zero),
        links[i - 1],
        link,
        true,
      );
      links.push(link);
    }
    badge = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setLinearDamping(2.8)
        .setAngularDamping(3)
        .setCanSleep(true),
    );
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(
        card.offsetWidth / 2 / unit,
        card.offsetHeight / 2 / unit,
        0.04,
      )
        .setMass(1)
        .setCollisionGroups(0),
      badge,
    );
    world.createImpulseJoint(
      RAPIER.JointData.spherical(zero, { x: 0, y: attachY, z: 0 }),
      links[3],
      badge,
      true,
    );
    dragging = false;
    accumulator = 0;
  };
  const draw = () => {
    const p = badge.translation(),
      q = badge.rotation();
    // Reflect the physics Y axis into CSS screen coordinates; retain full quaternion rotation.
    const { x, y, z, w } = q;
    const a = 1 - 2 * (y * y + z * z),
      b = 2 * (x * y - z * w),
      c = 2 * (x * z + y * w);
    const d = 2 * (x * y + z * w),
      e = 1 - 2 * (x * x + z * z),
      f = 2 * (y * z - x * w);
    const g = 2 * (x * z - y * w),
      h = 2 * (y * z + x * w),
      i = 1 - 2 * (x * x + y * y);
    body.style.transform = `translate3d(${p.x * unit}px,${-p.y * unit}px,${p.z * unit}px) matrix3d(${a},${-d},${g},0,${-b},${e},${-h},0,${c},${-f},${i},0,0,0,0,1)`;
    card.style.setProperty(
      "--badge-specular",
      String(0.08 + Math.min(0.18, Math.abs(q.y) * 0.3)),
    );
    card.style.setProperty("--badge-shadow-x", `${8 - q.y * 18}px`);
    drawCord(
      links.map((link) => {
        const p = link.translation();
        return { x: width / 2 + p.x * unit, y: height / 2 - p.y * unit };
      }),
    );
  };
  const tick = (now: number) => {
    frame = 0;
    if (!active || document.hidden) return;
    accumulator += Math.min((now - (previous || now - 16)) / 1000, 0.05);
    previous = now;
    while (accumulator >= 1 / 120) {
      if (dragging) {
        const p = badge.translation();
        // Responsive kinematic tracking like the reference, with bounded release velocity.
        const next = {
          x: p.x + (target.x - p.x) * 1,
          y: p.y + (target.y - p.y) * 1,
          z: target.z,
        };
        releaseVelocity = {
          x: Math.max(-18, Math.min(18, (next.x - p.x) * 120)),
          y: Math.max(-18, Math.min(18, (next.y - p.y) * 120)),
          z: 0,
        };
        badge.setNextKinematicTranslation(next);
        links.forEach((link) => link.wakeUp());
      } else {
        const position = badge.translation(),
          velocity = badge.linvel(),
          q = badge.rotation();
        const at = {
          x: position.x + 2 * (q.x * q.y - q.z * q.w) * attachmentHeight,
          y: position.y + (1 - 2 * (q.x * q.x + q.z * q.z)) * attachmentHeight,
          z: position.z + 2 * (q.y * q.z + q.x * q.w) * attachmentHeight,
        };
        const dx = at.x,
          dy = at.y - anchorHeight,
          dz = at.z,
          length = Math.hypot(dx, dy, dz);
        if (length > ropeLength + 0.001) {
          const radialVelocity =
            (velocity.x * dx + velocity.y * dy + velocity.z * dz) / length;
          const tension =
            Math.max(0, (length - ropeLength) * 400 + radialVelocity * 18) /
            120;
          badge.applyImpulseAtPoint(
            {
              x: (-dx / length) * tension,
              y: (-dy / length) * tension,
              z: (-dz / length) * tension,
            },
            at,
            true,
          );
        }
        const v = badge.angvel(),
          orientation = badge.rotation();
        // Reference lightly corrects yaw, while gravity and the joints drive the swing.
        badge.setAngvel(
          { x: v.x, y: v.y - orientation.y * 0.25, z: v.z },
          false,
        );
      }
      world.step();
      accumulator -= 1 / 120;
    }
    draw();
    if (
      dragging ||
      !badge.isSleeping() ||
      links.slice(1).some((link) => !link.isSleeping())
    )
      frame = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (active && !frame && !document.hidden) {
      previous = 0;
      frame = requestAnimationFrame(tick);
    }
  };
  const release = () => {
    if (!dragging) return;
    dragging = false;
    badge.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
    badge.setLinvel(releaseVelocity, true);
    wake();
  };
  build();
  draw();
  return {
    setActive(value: boolean) {
      active = value;
      if (value) wake();
      else {
        release();
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    draw,
    resize() {
      release();
      build();
      draw();
      wake();
    },
    grab(x: number, y: number) {
      const p = badge.translation();
      offset = { x: x / unit - p.x, y: -y / unit - p.y, z: 0 };
      target = { ...p };
      releaseVelocity = { ...zero };
      dragging = true;
      badge.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased, true);
      wake();
    },
    move(x: number, y: number) {
      target = {
        x: Math.max(
          (-width * 0.45) / unit,
          Math.min((width * 0.45) / unit, x / unit - offset.x),
        ),
        y: Math.max(
          (-height * 0.48) / unit,
          Math.min((height * 0.48) / unit, -y / unit - offset.y),
        ),
        z: 0,
      };
      wake();
    },
    release,
    nudge(direction: number) {
      badge.applyImpulse({ x: direction * 4, y: 1, z: 0.3 }, true);
      badge.applyTorqueImpulse(
        { x: 0.1, y: direction * 0.4, z: -direction * 0.5 },
        true,
      );
      wake();
    },
    dispose() {
      active = false;
      cancelAnimationFrame(frame);
      world.free();
    },
  };
}
export type BadgePhysics = Awaited<ReturnType<typeof createBadgePhysics>>;
