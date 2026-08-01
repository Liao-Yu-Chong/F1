// 產生 assets/scss/_motion.scss 裡的 linear() 彈簧曲線。
// 改參數重跑，把輸出貼回 _motion.scss。
//
//   node scripts/gen-springs.mjs
//
// x(t) = 1 - e^(-ζωt) · (cos(ω_d t) + (ζω / ω_d) · sin(ω_d t))
// ζ < 1 欠阻尼會過衝，ζ = 1 臨界阻尼剛好不過衝。
const spring = (zeta, omega, steps = 26) => {
  const damped = omega * Math.sqrt(Math.max(1e-9, 1 - zeta * zeta));
  const duration = zeta < 1 ? 6 / (zeta * omega) : 5 / omega;
  const stops = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = (i / steps) * duration;
    stops.push(
      Number(
        (zeta < 1
          ? 1 -
            Math.exp(-zeta * omega * t) *
              (Math.cos(damped * t) + ((zeta * omega) / damped) * Math.sin(damped * t))
          : 1 - Math.exp(-omega * t) * (1 + omega * t)
        ).toFixed(4)
      )
    );
  }

  stops[0] = 0;
  stops[stops.length - 1] = 1;
  return { stops, ms: Math.round(duration * 1000) };
};

// [名稱, 阻尼比, 角頻率]
for (const [name, zeta, omega] of [
  ["bounce", 0.55, 14],
  ["snap", 0.75, 18],
  ["settle", 1.0, 16]
]) {
  const { stops, ms } = spring(zeta, omega);
  console.log(`  --spring-${name}: linear(${stops.join(", ")});`);
  console.log(`  --spring-${name}-ms: ${ms}ms;\n`);
}
