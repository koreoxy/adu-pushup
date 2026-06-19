/**
 * Generates a beautiful 1080x1080 sharing card for workout results
 * @param {Object} session - The workout session data { reps, duration, type, calories, timestamp }
 * @param {number} streak - The current workout streak in days
 * @returns {Promise<string>} - Base64 Data URL of the PNG image
 */
export const generateShareCard = (session, streak = 0) => {
  return new Promise((resolve, reject) => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');

      // 1. Draw Background Sleek Gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1080);
      bgGrad.addColorStop(0, '#06080c');
      bgGrad.addColorStop(0.5, '#0d111d');
      bgGrad.addColorStop(1, '#111625');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1080, 1080);

      // 2. Draw Decorative Cyberpunk Diagonal Grid Lines
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.08)';
      ctx.lineWidth = 2;
      for (let i = -400; i < 1600; i += 100) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 400, 1080);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.04)';
      for (let i = 1400; i > -600; i -= 120) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i - 400, 1080);
        ctx.stroke();
      }

      // Draw subtle cyan/emerald radial glow at the center
      const radialGlow = ctx.createRadialGradient(540, 480, 100, 540, 480, 450);
      radialGlow.addColorStop(0, 'rgba(16, 185, 129, 0.12)');
      radialGlow.addColorStop(0.5, 'rgba(6, 182, 212, 0.04)');
      radialGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = radialGlow;
      ctx.beginPath();
      ctx.arc(540, 480, 450, 0, 2 * Math.PI);
      ctx.fill();

      // 3. Draw Brand Branding
      // Brand Logo rounded rectangle
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      const lx = 90, ly = 90, lw = 70, lh = 70, lRadius = 16;
      if (ctx.roundRect) {
        ctx.roundRect(lx, ly, lw, lh, lRadius);
      } else {
        ctx.rect(lx, ly, lw, lh);
      }
      ctx.fill();

      // Inner 'P'
      ctx.fillStyle = '#06080c';
      ctx.font = '900 42px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('P', lx + lw / 2, ly + lh / 2);

      // Brand Title
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 40px "Orbitron", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('NEO-PUSHUP', lx + lw + 20, ly + lh / 2 - 2);

      ctx.fillStyle = '#06b6d4';
      ctx.font = '900 40px "Orbitron", sans-serif';
      ctx.fillText('AI', lx + lw + 315, ly + lh / 2 - 2);

      // Sub-brand tagline
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.font = 'bold 18px "Orbitron", sans-serif';
      ctx.fillText('LATIHAN SELESAI', lx, ly + lh + 40);

      // 4. Draw Date & Time
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      const dateStr = new Date(session.timestamp).toLocaleDateString('id-ID', options);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.font = '500 24px "Outfit", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(dateStr, 1080 - 90, ly + lh / 2 + 5);

      // 5. Draw Central Neon Circular Display (Reps Count)
      // Glow Ring Shadow
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 10;
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 40;
      ctx.beginPath();
      ctx.arc(540, 470, 190, 0, 2 * Math.PI);
      ctx.stroke();

      // Secondary Dotted Ring
      ctx.shadowBlur = 0; // reset shadow
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 18]);
      ctx.beginPath();
      ctx.arc(540, 470, 210, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.setLineDash([]); // reset line dash

      // Reps Number Value
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 150px "Orbitron", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(session.reps.toString(), 540, 440);

      // Reps Unit Label
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 24px "Orbitron", sans-serif';
      ctx.fillText('TOTAL REPETISI', 540, 535);

      // 6. Draw 3 Stats Cards (Duration, Calories, Active Streak)
      const statsY = 760;
      const cardW = 270;
      const cardH = 150;
      const cardGap = 45;
      const startX = 540 - (3 * cardW + 2 * cardGap) / 2;

      const durationStr = `${Math.floor(session.duration / 60)}m ${session.duration % 60}s`;
      const statsData = [
        { label: 'DURASI LATIHAN', value: durationStr, color: '#06b6d4' },
        { label: 'KALORI TERBAKAR', value: `${session.calories} kcal`, color: '#10b981' },
        { label: 'HARI AKTIF (STREAK)', value: `${streak} HARI`, color: '#8b5cf6' }
      ];

      statsData.forEach((stat, index) => {
        const cx = startX + index * (cardW + cardGap);

        // Draw Stats Glass Card Background
        ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(cx, statsY, cardW, cardH, 20);
        } else {
          ctx.rect(cx, statsY, cardW, cardH);
        }
        ctx.fill();
        ctx.stroke();

        // Stat Label text
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.font = 'bold 16px "Orbitron", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(stat.label, cx + cardW / 2, statsY + 45);

        // Stat Value text
        ctx.fillStyle = stat.color;
        ctx.font = 'bold 28px "Orbitron", sans-serif';
        ctx.fillText(stat.value, cx + cardW / 2, statsY + 105);
      });

      // 7. Draw Footer decoration
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.font = 'bold 18px "Orbitron", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DIKUATKAN OLEH KECERDASAN BUATAN • NEO-PUSHUP AI', 540, 995);

      // Barcode graphic mock decoration to look ultra-sporty/strava-premium
      ctx.fillStyle = 'rgba(6, 182, 212, 0.2)';
      ctx.fillRect(90, 1025, 900, 3);

      // Return generated data URL
      resolve(canvas.toDataURL('image/png'));
    } catch (error) {
      reject(error);
    }
  });
};
