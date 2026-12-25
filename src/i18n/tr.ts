/** Turkish texts. This file defines the shape every other language must follow. */
export const tr = {
  units: { second: 'sn', minute: 'dk', hour: 'sa' },
  tabs: {
    study: 'Çalış',
    archive: 'Yanlışlarım',
    report: 'Rapor',
  },
  study: {
    title: 'Çalış',
    noSubject: 'Ders seçilmedi',
    noSubjectHint: 'Başlamadan önce ders ve konu seç',
    change: 'Değiştir',
    choose: 'Seç',
    changeA11y: 'Ders ve konuyu değiştir',
    start: 'Başlat',
    today: 'Bugün',
    todaySummary: (duration: string, questions: number) => `${duration} · ${questions} soru`,
    emptyToday: 'Bugün henüz oturum yok. Başlat’a dokununca ilk kaydın burada görünür.',
    questionCount: (n: number) => `${n} soru`,
    topicStudy: 'Konu çalışması',
    noResult: 'Sonuç girilmedi',
    edit: 'Düzelt',
    editHint: 'Sonucu ve saati düzeltmek için dokun',
  },
  picker: {
    subject: 'Ders',
    topic: 'Konu',
    noSubjects: 'Henüz ders yok. İlk dersini yazıp ekle.',
    topicOptional: 'Konu seçmek zorunda değilsin.',
    newSubject: 'Yeni ders',
    newTopic: 'Yeni konu',
    placeholder: 'Listede yoksa yaz',
    addSubject: 'Ders ekle',
    addTopic: 'Konu ekle',
  },
  archive: {
    title: 'Yanlışlarım',
  },
  report: {
    title: 'Rapor',
  },
  common: {
    underConstruction: 'Bu bölüm yapım aşamasında.',
    comingSoonTitle: 'Yakında',
    comingSoonBody: 'Oturum ekranı bir sonraki adımda gelecek.',
    ok: 'Tamam',
    close: 'Kapat',
    errorTitle: 'Bir sorun oldu',
    loadError: 'Dersler açılamadı. Tekrar dene.',
    saveError: 'Kaydedilemedi. Tekrar dene.',
  },
};

export type Strings = typeof tr;
