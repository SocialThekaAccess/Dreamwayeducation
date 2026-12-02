import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function NotFoundPage() {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 flex items-center justify-center px-4 py-16">
      <div className="max-w-2xl w-full text-center">
        {/* Animated 404 */}
        <div className="relative mb-8">
          <div className="text-[200px] font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600 leading-none animate-pulse">
            404
          </div>
          <div className="absolute inset-0 text-[200px] font-black text-orange-200 blur-2xl opacity-50 leading-none">
            404
          </div>
        </div>

        {/* Error Message */}
        <div className="space-y-4 mb-12">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
            Oops! Page Not Found
          </h1>
          <p className="text-lg text-gray-600 max-w-xl mx-auto leading-relaxed">
            The page you're looking for seems to have wandered off on its own study abroad adventure. 
            Let's get you back on track!
          </p>
        </div>

        {/* Countdown Timer */}
        <div className="mb-8 p-6 bg-white rounded-2xl shadow-lg border border-gray-100 max-w-md mx-auto">
          <p className="text-gray-600 mb-2">
            Redirecting to homepage in
          </p>
          <div className="text-5xl font-bold text-orange-500">
            {countdown}
          </div>
          <p className="text-sm text-gray-500 mt-2">seconds</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link 
            to="/" 
            className="px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-full hover:shadow-xl hover:scale-105 transform transition-all duration-300 w-full sm:w-auto"
          >
            🏠 Go Home Now
          </Link>
          <button 
            onClick={() => navigate(-1)}
            className="px-8 py-4 bg-white text-orange-600 font-bold rounded-full border-2 border-orange-500 hover:bg-orange-50 hover:scale-105 transform transition-all duration-300 w-full sm:w-auto"
          >
            ← Go Back
          </button>
        </div>

        {/* Quick Links */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-gray-600 mb-4 font-medium">Or explore these popular pages:</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/services" className="px-5 py-2 bg-orange-100 text-orange-700 rounded-full hover:bg-orange-200 transition-colors text-sm font-medium">
              Our Services
            </Link>
            <Link to="/countries" className="px-5 py-2 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors text-sm font-medium">
              Study Destinations
            </Link>
            <Link to="/contact" className="px-5 py-2 bg-green-100 text-green-700 rounded-full hover:bg-green-200 transition-colors text-sm font-medium">
              Contact Us
            </Link>
            <Link to="/about" className="px-5 py-2 bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition-colors text-sm font-medium">
              About Us
            </Link>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="mt-16 opacity-50">
          <svg className="w-32 h-32 mx-auto text-orange-300" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </div>
      </div>
    </div>
  );
}
