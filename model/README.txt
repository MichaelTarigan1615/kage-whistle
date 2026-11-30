Cara memasang model Teachable Machine di Kage Whistle:

1. Buka https://teachablemachine.withgoogle.com/train/audio (Audio Project).
2. Buat 3 kelas:
   - Background Noise (rekam hening ruangan 20 detik)
   - Siulan (rekam 40-60 sampel siulan nada normal & tinggi)
   - Teriakan (rekam 40-60 sampel teriakan, bicara keras, tepuk tangan)
3. Klik Train Model -> Export Model -> TensorFlow.js -> Download my model.
4. Ekstrak hasil unduhan dan salin 3 file berikut ke dalam folder model/ ini:
   - model.json
   - metadata.json
   - weights.bin
5. Push ke GitHub agar Vercel otomatis deploy ulang.
   Saat ketiga file ada di folder model/, game otomatis mengaktifkan mode "Hybrid ML + FFT".
