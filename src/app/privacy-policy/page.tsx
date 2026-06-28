"use client"

import { Navbar } from '@/components/navbar'
import { motion } from 'framer-motion'

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <Navbar />
      
      <main className="pt-32 pb-24 px-6 max-w-4xl mx-auto space-y-12">
        <section className="text-center space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-ring font-bold uppercase tracking-[0.2em] text-xs block mb-4">
              Legal Information
            </span>
            <h1 className="text-4xl md:text-5xl font-bold font-heading tracking-wide">
              Privacy Policy
            </h1>
            <div className="h-1 w-20 bg-ring mx-auto mt-6"></div>
          </motion.div>
        </section>

        <motion.section 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="prose prose-sm md:prose-base dark:prose-invert prose-headings:font-heading prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-ring max-w-none"
        >
          <p>Last Updated: {new Date().toLocaleDateString()}</p>
          
          <h2>1. Introduction</h2>
          <p>
            Welcome to VAYQAR Restaurant Group (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). We are committed to protecting your personal information and your right to privacy. If you have any questions or concerns about our policy, or our practices with regards to your personal information, please contact us.
          </p>

          <h2>2. Information We Collect</h2>
          <p>
            We collect personal information that you voluntarily provide to us when registering on the website, expressing an interest in obtaining information about us or our products and services (such as reserving a table or making a bulk order inquiry), or otherwise contacting us.
          </p>
          <ul>
            <li><strong>Personal Info:</strong> Name, phone number, delivery address (if applicable), and order history.</li>
            <li><strong>Usage Data:</strong> We may collect data on how the website is accessed and used to improve our service.</li>
          </ul>

          <h2>3. How We Use Your Information</h2>
          <p>
            We use personal information collected via our website for a variety of business purposes described below:
          </p>
          <ul>
            <li>To facilitate account creation and logon process.</li>
            <li>To fulfill and manage your orders and reservations.</li>
            <li>To send administrative information to you.</li>
            <li>To protect our Services (e.g. fraud monitoring).</li>
          </ul>

          <h2>4. Will Your Information Be Shared With Anyone?</h2>
          <p>
            We only share information with your consent, to comply with laws, to provide you with services, to protect your rights, or to fulfill business obligations. We do not sell your personal information to third parties.
          </p>

          <h2>5. How Long Do We Keep Your Information?</h2>
          <p>
            We will only keep your personal information for as long as it is necessary for the purposes set out in this privacy policy, unless a longer retention period is required or permitted by law (such as tax, accounting or other legal requirements).
          </p>

          <h2>6. Contact Us</h2>
          <p>
            If you have questions or comments about this policy, you may email us at privacy@vayqar.com or by post to our restaurant address.
          </p>
        </motion.section>
      </main>
    </div>
  )
}
