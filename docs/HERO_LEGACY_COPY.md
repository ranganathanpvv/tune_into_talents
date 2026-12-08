    <!-- 2. STYLISH HERO SECTION -->
    <section class="hero-container">
        <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

                <!-- Hero Left Profile Card -->
                <div class="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left">
                    <div class="hero-intro-card w-full max-w-sm lg:max-w-none">
                        <div class="hero-avatar-wrap">
                            <img src="{{ url_for('static', filename='tutor-pic.jpg') }}" alt="Vaishali Sridharan"
                                class="hero-tutor-img">
                        </div>
                        <h1 class="font-serif text-2xl sm:text-3xl font-bold mt-4 text-[#2d7779]">VAISHALI SRIDHARAN
                        </h1>
                        <p class="text-xs font-bold uppercase tracking-widest text-[#b99a57] mt-1">Founder · Vocal Coach
                        </p>
                        <p class="text-xs text-[#233344] mt-2 font-small" style="font-style:italic">B.A Music · Sound
                            Engineer</p>
                    </div>
                </div>

                <!-- Hero Right Slider Card -->
                <div class="lg:col-span-7">
                    <div class="glass-card p-6 sm:p-10 relative shadow-2xl">
                        <div id="hero-slider" class="min-h-[220px] flex items-center">

                            <div class="slide-item block opacity-100 w-full">
                                <span class="eyebrow-hero">Welcome To Music</span>
                                <h2 class="font-serif text-2xl sm:text-4xl font-bold text-white mt-2 mb-4 leading-snug">
                                    A place to learn, grow and find your voice
                                </h2>
                                <p class="text-slate-100 text-sm sm:text-base leading-relaxed">
                                    Discover the beauty of music — Build a strong musical foundation through guided
                                    Carnatic vocal lessons, devotional music, and personalized voice culture training.
                                </p>
                            </div>

                            <div class="slide-item hidden opacity-0 w-full">
                                <span class="eyebrow-hero">Custom Mentorship</span>
                                <h2 class="font-serif text-2xl sm:text-4xl font-bold text-white mt-2 mb-4 leading-snug">
                                    Personalized Vocal Training
                                </h2>
                                <p class="text-slate-100 text-sm sm:text-base leading-relaxed">
                                    Focused one-on-one sessions to help you understand and develop your unique vocal
                                    range, breath control, and pitch accuracy through guided practice.
                                </p>
                            </div>

                        </div>

                        <!-- Hero Controls & Action Buttons -->
                        <div
                            class="flex flex-col sm:flex-row items-center justify-between mt-8 pt-6 border-t border-white/20 gap-4">
                            <div class="flex items-center gap-3">
                                <a href="#courses" class="btn secondary">Explore Courses</a>
                                <a href="https://wa.me/{{ whatsapp_phone }}?text=Hello%20Vaishali%20Ma'am,%20I%20would%20like%20to%20enquire%20about%20a%20Demo%20Class!"
                                    target="_blank" rel="noopener noreferrer" class="btn">Book Demo Class</a>
                            </div>

                            <div class="flex items-center gap-3">
                                <button id="prev-slide" class="slide-nav-btn focus:outline-none"
                                    aria-label="Previous Slide">
                                    <i class="fa-solid fa-chevron-left text-xs"></i>
                                </button>
                                <button id="next-slide" class="slide-nav-btn focus:outline-none"
                                    aria-label="Next Slide">
                                    <i class="fa-solid fa-chevron-right text-xs"></i>
                                </button>
                                <div class="flex items-center gap-1.5 ml-2">
                                    <span class="dot-indicator active"></span>
                                    <span class="dot-indicator inactive"></span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    </section>

