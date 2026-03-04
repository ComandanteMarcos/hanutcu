export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=60');

  const zaman = new Date().toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' });

  // GenelPara API — gram altın satış fiyatı (GA.satis)
  // API anahtarı gerektirmez, Türkiye piyasası bazlı
  try {
    const r    = await fetch('https://api.genelpara.com/embed/altin.json');
    const data = await r.json();

    const satis = data?.GA?.satis;
    if (satis) {
      const fiyat = parseFloat(String(satis).replace(/\./g, '').replace(',', '.'));
      if (fiyat > 100) {
        return res.status(200).json({ fiyat, kaynak: 'GenelPara (satış)', zaman });
      }
    }
    throw new Error('GA.satis parse edilemedi');
  } catch (e1) {

    // Yedek: Truncgil v4
    try {
      const r2  = await fetch('https://finans.truncgil.com/v4/today.json');
      const d2  = await r2.json();
      const key = Object.keys(d2).find(k => k.toLowerCase().includes('gram'));
      if (key) {
        const satis = d2[key]?.Satış || d2[key]?.satis;
        if (satis) {
          const fiyat = parseFloat(String(satis).replace(/\./g, '').replace(',', '.'));
          if (fiyat > 100) return res.status(200).json({ fiyat, kaynak: 'Truncgil (satış)', zaman });
        }
      }
      throw new Error('bulunamadı');
    } catch (e2) {
      return res.status(500).json({ hata: 'Fiyat alınamadı', detay: [e1.message, e2.message] });
    }
  }
}
