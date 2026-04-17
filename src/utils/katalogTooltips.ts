/** Sigorta koduna göre kısa açıklama (ön izleme tooltip / title). */
export const sigortaTooltipMetni: Record<string, string> = {
  Yok:
    'Zorunlu trafik sigortası dışında ek güvence yoktur; araç hasarı ve çalıntı riski sizin sorumluluğunuzdadır.',
  Mini:
    'Mini hasar güvencesi: cam, çizik ve düşük bedelli hasarlarda sınırlı koruma; detaylar sözleşmede.',
  TamKasko:
    'Tam kasko: çarpışma, hırsızlık ve genişletilmiş riskler için yüksek koruma; poliçe koşulları geçerlidir.',
};

/** Ekstra ürün koduna göre açıklama (GPS, çocuk koltuğu vb.). */
export const ekstraTooltipMetni: Record<string, string> = {
  GPS: 'Araç içi navigasyon cihazı; güzergâh ve trafik bilgisi için günlük kiralık.',
  CocukKoltugu:
    'Yaş ve kiloya uygun çocuk güvenlik koltuğu; teslimatta araçla birlikte hazırlanır.',
};

export function sigortaTooltip(kod: string): string {
  return sigortaTooltipMetni[kod] ?? 'Seçtiğiniz sigorta paketi; poliçe kapsamı sözleşmede belirtilir.';
}

export function ekstraTooltip(kod: string, ad: string): string {
  return ekstraTooltipMetni[kod] ?? `${ad}: günlük ücretli ek ekipman veya hizmet.`;
}
