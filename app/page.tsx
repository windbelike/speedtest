import SpeedTest from "@/components/speed-test";

export default function Home() {
  return (
    <main className="min-h-screen bg-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-stone-900 mb-2 tracking-tight">
            Speed Test
          </h1>
          <p className="text-stone-500">
            Check your internet connection speed and location info
          </p>
        </div>
        <SpeedTest />
      </div>
    </main>
  );
}
