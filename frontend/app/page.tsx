import Link from "next/link";

const cards = [
  {
    title: "Компьютерийн сэлбэгийн дэлгүүр",
    description: "PC-ийн эд анги үзэж, захиалга үүсгээд, хүргэлтийн явцаа аккаунтаасаа дагана.",
    href: "/shop",
  },
  {
    title: "Хэрэглэгчийн хэсэг",
    description: "Нэвтрээд захиалгаа үзэж, худалдан авалтаа хянаж, захиалгын урсгалаа удирдана.",
    href: "/login",
  },
  {
    title: "Захиалга хянах",
    description: "Шууд төлөв, хүрэх хугацаа, маршрутын мэдээлэлтэй нийтийн хяналтын хуудас.",
    href: "/track",
  },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-6">
          <div className="eyebrow">Дэлгүүр + хүргэлтийн удирдлага</div>
          <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-slate-950 md:text-6xl">
            Компьютерийн сэлбэгээ захиалаад, ижил системээс хүргэлтийн явцаа шууд хянаарай.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-600">
            Хэрэглэгч нэг дороос бараагаа үзэж, захиалж, хүргэлтийн бүх явцыг хянах боломжтой.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className="primary-button">
              Дэлгүүр үзэх
            </Link>
            <Link href="/login" className="secondary-button">
              Хэрэглэгчээр нэвтрэх
            </Link>
            <Link href="/signup" className="secondary-button">
              Бүртгүүлэх
            </Link>
          </div>
        </section>

        <section className="grid gap-4">
          {cards.map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="glass-panel rounded-[2rem] p-6 transition-transform hover:-translate-y-1"
            >
              <div className="eyebrow">Хэсэг</div>
              <h2 className="mt-3 text-2xl font-semibold">{card.title}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">{card.description}</p>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}
