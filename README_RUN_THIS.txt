تشغيل النظام المعدل:

1) Backend:
cd backend
pip install -r requirements.txt
uvicorn api:app --reload --host 127.0.0.1 --port 8000

افتحي للتأكد:
http://127.0.0.1:8000/docs

2) Frontend:
cd frontend
npm install
npm run dev

افتحي:
http://localhost:3000

ملاحظة: الفرونت مربوط على http://127.0.0.1:8000 تلقائياً.
إذا غيرتي البورت، عدلي NEXT_PUBLIC_API_BASE_URL.
