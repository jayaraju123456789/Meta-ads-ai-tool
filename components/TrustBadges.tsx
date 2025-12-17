"use client";

export default function TrustBadges() {
    const brands = ["GUESS", "NOOD", "NOAH", "PEDAL", "telenet", "HØNO"];

    return (
        <section className="py-16 dark-bg-secondary">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-12">
                    <div className="inline-flex flex-col items-center gap-2 mb-8">
                        <svg className="w-12 h-12 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                        </svg>
                        <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                            Meta Business Partner
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-12">
                    {brands.map((brand, index) => (
                        <div
                            key={index}
                            className="text-2xl font-bold text-gray-500 hover:text-gray-300 transition"
                        >
                            {brand}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
