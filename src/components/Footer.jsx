import React from "react";
import { 
  FaWhatsapp,
  FaYoutube,
  FaInstagram,
  FaFacebook,
  FaTelegram,
  FaDiscord,
  FaGithub,
  FaLinkedin,
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope
} from "react-icons/fa";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const instituteName = "Soft Game Studio";
  
  // Social media links data
  const socialLinks = [
    {
      href: "https://www.facebook.com/profile.php?id=61570435445258",
      icon: FaFacebook,
    },
    {
      href: "https://www.instagram.com/softgamestudioofficial/",
      icon: FaInstagram,
    },
    {
      href: "https://www.youtube.com/@SoftGameStudioOfficial",
      icon: FaYoutube,
    },
    {
      href: "https://whatsapp.com/channel/0029VaeXVLD4SpkEzB372n2B",
      icon: FaWhatsapp,
    },
    { href: "https://t.me/softgamestudio", icon: FaTelegram },
    { href: "https://github.com/SOFTGAMESTUDIO", icon: FaGithub },
    { href: "https://discord.com/invite/p5mzsy6r", icon: FaDiscord },
    {
      href: "https://www.linkedin.com/company/soft-game-studio/",
      icon: FaLinkedin,
    },
  ];

  // Contact information
  const contactInfo = [
    {
      icon: FaMapMarkerAlt,
      text: "St. No. 5, Nai Abadi, Abohar, Punjab (152116)",
      url: "https://www.google.com/maps/dir//Soft+Game+Studio+5+Nai+Abadi+Abohar,+Punjab+152116/@30.1357262,74.1914341,16z/data=!4m5!4m4!1m0!1m2!1m1!1s0x3917a7fc822bb6d5:0x5b75b3e3b05f703a"
    },
    {
      icon: FaPhone,
      text: "+91 9914267704",
      url: "tel:+919914267704"
    },
    {
      icon: FaEnvelope,
      text: "officialsoftgamestudio@gmail.com",
      url: "mailto:officialsoftgamestudio@gmail.com"
    }
  ];

  return (
    <footer className="bg-white text-gray-800 shadow-md" role="contentinfo">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        
        {/* Brand/About Section */}
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold mb-4 text-purple-700">Attendance System</h2>
          <p className="text-gray-600 mb-4">
            A modern solution for schools and colleges to manage attendance with real-time tracking, 
            accurate reports, and easy access for admins, teachers, and students.
          </p>
          
          {/* Feature Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
              <h3 className="font-semibold text-blue-600 mb-2">Admin</h3>
              <p className="text-sm text-gray-600">Manage students, teachers, and subjects with ease.</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
              <h3 className="font-semibold text-blue-600 mb-2">Teacher</h3>
              <p className="text-sm text-gray-600">Mark attendance, assign marks, and generate reports.</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
              <h3 className="font-semibold text-blue-600 mb-2">Student</h3>
              <p className="text-sm text-gray-600">Track attendance records and subject-wise percentages.</p>
            </div>
          </div>
        </div>

         {/* Social Media & Newsletter */}
        <div>
          <h3 className="text-xl font-semibold mb-4 pb-2 border-b border-purple-500">Connect With Us</h3>
          
          {/* Social Media Links */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            {socialLinks.map((item, idx) => (
              <a
                key={idx}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-purple-50 p-3 rounded-lg flex items-center justify-center text-purple-700 hover:text-white hover:bg-purple-600 transition-all duration-300 transform hover:scale-105 border border-purple-100"
              >
                <item.icon className="text-lg" />
              </a>
            ))}
          </div>
        </div>

        {/* Contact Information */}
        <div>
          <h3 className="text-xl font-semibold mb-4 pb-2 border-b border-purple-500">Contact Us</h3>
          <div className="space-y-4">
            {contactInfo.map((item, index) => {
              const Icon = item.icon;
              return (
                <a 
                  key={index}
                  href={item.url} 
                  className="flex items-start text-gray-600 hover:text-purple-700 transition-colors duration-200 group"
                >
                  <Icon className="mr-3 flex-shrink-0 mt-1 text-blue-600 group-hover:scale-110 transition-transform" />
                  <span className="text-sm">{item.text}</span>
                </a>
              );
            })}
          </div>
        </div>

       
      </div>

      {/* Copyright Bar */}
      <div className="bg-purple-50 py-4 border-t border-purple-100">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-600 text-sm mb-2 md:mb-0">
            © {currentYear} {instituteName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;