"use client";

import { motion } from "framer-motion";
import {
  FileText,
  Heart,
  Shield,
  Zap,
  Users,
  Github,
  Twitter,
  Mail
} from "lucide-react";
import Link from "next/link";

export function Footer() {
  const features = [
    { icon: Shield, text: "Secure" },
    { icon: Zap, text: "Fast" },
    { icon: Users, text: "Trusted" }
  ];

  const links = [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
    { href: "/support", label: "Support" },
    { href: "/about", label: "About" }
  ];

  const socialLinks = [
    { href: "#", icon: Github, label: "GitHub" },
    { href: "#", icon: Twitter, label: "Twitter" },
    { href: "#", icon: Mail, label: "Contact" }
  ];

  return (
    <motion.footer
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="relative border-t border-border/40 bg-gradient-to-br from-background via-background to-background/50 backdrop-blur-sm"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent opacity-50" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Brand Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="lg:col-span-1 space-y-4"
          >
            <div className="flex items-center space-x-3">
              <div className="relative group">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary via-primary to-primary/80 flex items-center justify-center shadow-lg group-hover:shadow-primary/25 transition-all duration-300">
                  <FileText className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                SignFlow
              </span>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
              Streamline your document signing process with our secure, fast,
              and user-friendly platform designed for modern businesses.
            </p>

            {/* Features */}
            <div className="flex items-center space-x-6">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.text}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.4 + index * 0.1 }}
                  className="flex items-center space-x-2 text-xs text-muted-foreground group cursor-pointer"
                >
                  <div className="p-1 rounded-md bg-accent/50 group-hover:bg-primary/10 transition-colors duration-300">
                    <feature.icon className="h-3 w-3 group-hover:text-primary transition-colors duration-300" />
                  </div>
                  <span className="group-hover:text-foreground transition-colors duration-300">
                    {feature.text}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Links Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="lg:col-span-1"
          >
            <h3 className="text-sm font-semibold text-foreground mb-4">
              Quick Links
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {links.map((link, index) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                >
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors duration-300 block py-1 hover:translate-x-1 transform transition-transform duration-300"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Social & Contact Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="lg:col-span-1 space-y-4"
          >
            <h3 className="text-sm font-semibold text-foreground">
              Connect With Us
            </h3>
            <div className="flex items-center space-x-3">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.6 + index * 0.1 }}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2.5 rounded-xl bg-accent/50 hover:bg-primary/10 border border-border/50 hover:border-primary/20 transition-all duration-300 group"
                  aria-label={social.label}
                >
                  <social.icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors duration-300" />
                </motion.a>
              ))}
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <p>Need help? We're here for you</p>
              <p className="font-medium text-foreground">
                24/7 Support Available
              </p>
            </div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="mt-12 pt-8 border-t border-border/40 flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0"
        >
          <div className="flex items-center space-x-4 text-xs text-muted-foreground">
            <span>© 2024 SignFlow. All rights reserved.</span>
            <div className="hidden md:block w-px h-4 bg-border/60" />
            <span className="hidden md:inline">
              Built for the future of digital signatures
            </span>
          </div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="flex items-center space-x-2 text-xs text-muted-foreground group cursor-pointer"
          >
            <span className="group-hover:text-foreground transition-colors duration-300">
              Made with
            </span>
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatDelay: 3
              }}
            >
              <Heart
                className="h-3.5 w-3.5 text-red-500 drop-shadow-sm"
                fill="currentColor"
              />
            </motion.div>
            <span className="group-hover:text-foreground transition-colors duration-300">
              for secure document signing
            </span>
          </motion.div>
        </motion.div>
      </div>
    </motion.footer>
  );
}
