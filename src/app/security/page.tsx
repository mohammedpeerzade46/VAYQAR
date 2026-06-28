"use client"

import { Navbar } from '@/components/navbar'
import { motion } from 'framer-motion'
import { ShieldCheck, Lock, Server } from 'lucide-react'

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <Navbar />
      
      <main className="pt-32 pb-24 px-6 max-w-5xl mx-auto space-y-16">
        <section className="text-center space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-ring font-bold uppercase tracking-[0.2em] text-xs block mb-4">
              Commitment to Safety
            </span>
            <h1 className="text-4xl md:text-5xl font-bold font-heading tracking-wide">
              Data Security
            </h1>
            <div className="h-1 w-20 bg-ring mx-auto mt-6"></div>
          </motion.div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-card border border-border/40 p-8 rounded-2xl flex flex-col items-center text-center space-y-4 shadow-sm"
          >
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              <Lock className="h-5 w-5 text-ring" />
            </div>
            <h3 className="font-heading text-lg font-bold">Encrypted Communication</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              All communications between your browser and our servers are encrypted via HTTPS (TLS), ensuring your data remains private and secure in transit.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="bg-card border border-border/40 p-8 rounded-2xl flex flex-col items-center text-center space-y-4 shadow-sm"
          >
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              <Server className="h-5 w-5 text-ring" />
            </div>
            <h3 className="font-heading text-lg font-bold">Secure Infrastructure</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Our backend relies on industry-standard secure providers with built-in protections against DDoS attacks, data breaches, and vulnerabilities.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="bg-card border border-border/40 p-8 rounded-2xl flex flex-col items-center text-center space-y-4 shadow-sm"
          >
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-ring" />
            </div>
            <h3 className="font-heading text-lg font-bold">Data Minimization</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              We only collect data strictly necessary to fulfill your orders and reservations. We do not store sensitive payment information directly on our servers.
            </p>
          </motion.div>
        </section>

        <motion.section 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="prose prose-sm md:prose-base dark:prose-invert prose-headings:font-heading prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-ring max-w-none pt-12 border-t border-border/40"
        >
          <h2>Vulnerability Reporting</h2>
          <p>
            We take the security of our systems seriously. If you believe you have found a security vulnerability in our application, please report it to us immediately. We will investigate all legitimate reports and do our best to quickly fix the problem.
          </p>
          <p>
            Please contact us at <strong>security@vayqar.com</strong> with details of the vulnerability.
          </p>
        </motion.section>
      </main>
    </div>
  )
}
