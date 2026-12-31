/* Sounds that voices often get wrong, from one syllable to a sentence. The last one is read after every choice. */
export const LANGUAGES = [
  { lang: 'vi-VN', title: 'Tiếng Việt', samples: [['bà', 'grandma'], ['đò', 'boat'], ['nhỏ', 'smallfish'], ['nghỉ', 'moon'], ['quả bưởi', 'pomelo'], ['máy bay', 'plane'], ['ở', 'house'], ['con chuồn chuồn', 'dragonfly'], ['Mưa rơi trên mái nhà, cả nhà ngồi bên bếp lửa.', 'raincloud'], ['Bà và bé đi đò.', 'ferry']] },
  { lang: 'en-US', title: 'Tiếng Anh', samples: [['cow', 'cow'], ['sheep', 'sheep'], ['three ducks', 'duck'], ['Hello, how are you?', 'girl'], ['The hen is in the yard.', 'hen']] },
] as const;
