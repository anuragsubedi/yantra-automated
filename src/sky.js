import * as T from "three";
export function sky(scene, sun, ambient) {
  const day = new T.Color(0xc3e9eb),
    dawn = new T.Color(0xffb88a),
    night = new T.Color(0x253565);
  const coords = new Float32Array(480 * 3);
  for (let i = 0; i < coords.length; i++) coords[i] = Math.random() * 22 - 11;
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(coords, 3));
  const rain = new T.Points(
    geo,
    new T.PointsMaterial({
      color: 0xe2f7ff,
      size: 0.049,
      transparent: true,
      opacity: 0.6,
    }),
  );
  scene.add(rain);
  return (p, now) => {
    const t = (now - p.start) / 1000;
    const phase = (t / 180 + 0.13) * Math.PI * 2;
    const altitude = Math.sin(phase);
    const light = T.MathUtils.smoothstep(altitude, -0.32, 0.54);
    const warmth = Math.pow(1 - Math.abs(altitude), 3);
    const shower = T.MathUtils.smoothstep(
      Math.sin(t * 0.082 - 1.7) + 0.3 * Math.cos(t * 0.22),
      0.53,
      0.93,
    );
    scene.background
      .copy(night)
      .lerp(day, light)
      .lerp(dawn, warmth * 0.77)
      .multiplyScalar(1 - shower * 0.26);
    scene.fog.color.copy(scene.background);
    scene.fog.density = 0.032 + warmth * 0.03 + shower * 0.018;
    ambient.color.copy(scene.background).lerp(day, 0.26);
    ambient.intensity = 1.05 + light * 0.74;
    sun.color
      .set(0xaccbff)
      .lerp(new T.Color(0xfff1d9), light)
      .lerp(dawn, warmth);
    sun.intensity = 0.46 + light * 1.65 - shower * 0.42;
    rain.visible = shower > 0.08;
    if (rain.visible) {
      rain.material.opacity = shower * 0.62;
      rain.position.x = Math.sin(t) * 0.7;
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++)
        pos.setY(i, (((i * 13.719 - t * 8) % 12) + 12) % 12);
      pos.needsUpdate = true;
    }
  };
}
