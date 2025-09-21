"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Shield,
  Zap,
  Users,
  CheckCircle,
  FileText,
  Upload,
  Link as LinkIcon
} from "lucide-react";
import Link from "next/link";
import { Layout } from "@/components/layout/Layout";

export default function HomePage() {
  const features = [
    {
      icon: Shield,
      title: "Secure & Legal",
      description: "Legally-binding e-signatures with enterprise-grade security"
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Upload, generate links, and receive signatures in minutes"
    },
    {
      icon: Users,
      title: "Easy Collaboration",
      description: "Seamless workflow for teams and clients"
    }
  ];

  const steps = [
    {
      icon: Upload,
      title: "Upload Document",
      description: "Drag and drop your PDF document",
      step: "01"
    },
    {
      icon: LinkIcon,
      title: "Generate Link",
      description: "Create unique signing links for clients",
      step: "02"
    },
    {
      icon: FileText,
      title: "Receive Signature",
      description: "Get legally-binding signatures instantly",
      step: "03"
    }
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
            <div className="text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="mb-8"
              >
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6">
                  Digital Signatures
                  <br />
                  <span className="text-primary">Made Simple</span>
                </h1>
                <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-8">
                  Upload documents, generate signing links, and receive
                  legally-binding e-signatures with our secure and user-friendly
                  platform.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="flex flex-col sm:flex-row gap-4 justify-center items-center"
              >
                <Link href="/upload">
                  <motion.div className="bg-primary text-primary-foreground px-8 py-4 rounded-lg font-semibold text-lg flex items-center space-x-2 hover:bg-primary/90 transition-colors cursor-pointer">
                    <span>Get Started</span>
                    <ArrowRight className="h-5 w-5" />
                  </motion.div>
                </Link>
                <Link href="/documents">
                  <motion.div className="border border-border bg-background text-foreground px-8 py-4 rounded-lg font-semibold text-lg hover:bg-accent transition-colors cursor-pointer">
                    View Documents
                  </motion.div>
                </Link>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Why Choose SignFlow?
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Built for modern businesses that need secure, efficient document
                signing
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="text-center p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-shadow"
                  >
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                      <Icon className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground">
                      {feature.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                How It Works
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Three simple steps to get your documents signed
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={step.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="relative text-center p-6"
                  >
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-primary text-primary-foreground rounded-full mb-4 text-2xl font-bold">
                      {step.step}
                    </div>
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-accent rounded-full mb-4">
                      <Icon className="h-8 w-8 text-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">
                      {step.title}
                    </h3>
                    <p className="text-muted-foreground">{step.description}</p>
                    {index < steps.length - 1 && (
                      <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-border transform -translate-y-1/2" />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to Get Started?
              </h2>
              <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                Join thousands of businesses already using SignFlow for their
                document signing needs
              </p>
              <Link href="/upload">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-white text-primary px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors"
                >
                  Start Signing Today
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
