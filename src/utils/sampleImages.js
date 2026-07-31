/**
 * SVG / Canvas sample image generator for instant live testing
 */

export function generateSampleFile(type = 'nature') {
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');

  if (type === 'landscape') {
    // Sunset gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 1080);
    grad.addColorStop(0, '#ff7e5f');
    grad.addColorStop(0.5, '#feb47b');
    grad.addColorStop(1, '#6a11cb');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1920, 1080);

    // Sun
    ctx.fillStyle = '#fffcdd';
    ctx.beginPath();
    ctx.arc(960, 600, 180, 0, Math.PI * 2);
    ctx.fill();

    // Mountains
    ctx.fillStyle = '#2b1055';
    ctx.beginPath();
    ctx.moveTo(0, 1080);
    ctx.lineTo(400, 600);
    ctx.lineTo(800, 900);
    ctx.lineTo(1300, 450);
    ctx.lineTo(1920, 1080);
    ctx.fill();

    // Text label
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.font = 'bold 60px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sample Sunset Landscape (1920x1080)', 960, 200);
  } else if (type === 'portrait') {
    // Vibrant abstract portrait
    const grad = ctx.createRadialGradient(960, 540, 50, 960, 540, 800);
    grad.addColorStop(0, '#00f2fe');
    grad.addColorStop(1, '#4facfe');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1920, 1080);

    // Dynamic pattern
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `hsla(${i * 12}, 80%, 65%, 0.3)`;
      ctx.beginPath();
      ctx.arc(
        (i * 97) % 1920,
        (i * 113) % 1080,
        100 + (i * 10) % 250,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Vibrant Abstract Sample Photo', 960, 540);
  } else {
    // Document / ID Card Mock
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 1920, 1080);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 1920, 160);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 50px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('OFFICIAL DOCUMENT SCAN MOCK', 80, 100);

    ctx.fillStyle = '#e2e8f0';
    for (let i = 0; i < 12; i++) {
      ctx.fillRect(80, 240 + i * 60, 1760, 30);
    }

    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(80, 980, 400, 50);
  }

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      const file = new File([blob], `sample_${type}.jpg`, { type: 'image/jpeg' });
      resolve(file);
    }, 'image/jpeg', 0.95);
  });
}
