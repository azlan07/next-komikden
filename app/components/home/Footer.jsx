'use client';

/**
 * Footer - Clean Minimal Design
 */
const Footer = () => {
  return (
    <footer className="bg-gray-900 border-t border-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Main Content */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">
              KomikDen
            </h3>
            <p className="text-gray-500 text-sm">
              Platform baca manga, manhwa, dan manhua
            </p>
          </div>

          <div className="text-sm text-gray-500">
            © 2024 KomikDen. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;