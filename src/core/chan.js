// Dấu chân theo quãng đường thật, không theo số khung hình: máy 20 hay 60 hình mỗi giây đều để lại chừng ấy dấu.
/** trả về hoành độ các dấu chân vừa đặt từ lần vẽ trước tới x; nen: đang chạm đất */
export function buocChan(a, x, nen, dai = 26) {
  const cu = a.buocX ?? x, di = Math.abs(x - cu), L = []; a.buocX = x; if (di > 240) { a.buocT = 0; return L; } /* dịch chuyển, hồi sinh */ a.buocT = (a.buocT || 0) + di; if (!nen) { a.buocT = Math.min(a.buocT, dai); return L; }
  const h = Math.sign(x - cu); while (a.buocT > dai) { a.buocT -= dai; L.push(x - h * a.buocT); } return L;
}
