"use client";

import { useEffect, useState } from "react";
import { subscribeToActiveJobs, createApplication, getJob, getDepartmentFormConfig, saveFormResponse, subscribeToDepartmentForms } from "@/lib/firestore";
import { Job, DEPARTMENTS, CustomField, DepartmentFormConfig, Department } from "@/types";
import toast, { Toaster } from "react-hot-toast";
import {
  Briefcase,
  MapPin,
  Clock,
  GraduationCap,
  DollarSign,
  ChevronRight,
  X,
  Link as LinkIcon,
  Send,
  Building2,
  Search,
  Loader2,
  Upload,
  CheckCircle,
  Menu,
  Lightbulb,
  Target,
  Cpu,
  TrendingUp,
  Users,
  Award,
  ArrowRight
} from "lucide-react";

// ===== Anveshan assets (public CDN URLs) =====
const ASSETS = {
  logo: "https://www.anveshan.farm/cdn/shop/files/anveshan-logo-updates-register-mark.png?v=1728463199&width=300",
  hero: "https://www.anveshan.farm/cdn/shop/files/42478615568dfcf9e7e24f1ca20f472ca82c6639_1_c3631735-fddf-42f0-b7fc-1a20209e444c.jpg?v=1764138374&width=1600",
  founders: "https://www.anveshan.farm/cdn/shop/files/2fe38f27667d4e793f4cc5fcc823d8b0243fc788_0efd8dbd-ad42-4169-a906-940cd72c6338.png?v=1764671670&width=900",
  quality: "https://www.anveshan.farm/cdn/shop/files/Artboard_1_1_54543bf2-62c1-436a-bd00-875db9e6b0cd.jpg?format=webp&v=1752471920&width=900",
  fixing: "https://www.anveshan.farm/cdn/shop/files/71c33ce840e3a3c690b2c97981d6e777f3127cb5_1.jpg?v=1764138455&width=900"
};

// Navigation links (single-page anchors)
const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About us" },
  { id: "jobs", label: "All Jobs" },
  { id: "benefits", label: "Why Anveshan" }
];

// Benefits section content
const BENEFITS = [
  { icon: Lightbulb, title: "Competitive Salary & Benefits", desc: "Enjoy a competitive salary and a comprehensive benefits package." },
  { icon: Target, title: "Professional Development", desc: "Access to professional development and training opportunities." },
  { icon: Cpu, title: "Work with Advanced Technology", desc: "Experience state-of-the-art technology in a fast-paced environment." },
  { icon: TrendingUp, title: "Be Part of a Growing Leader", desc: "Join a rapidly growing leader in the food and agriculture sector." },
  { icon: Users, title: "Collaborative Environment", desc: "Work in a collaborative and inclusive environment where teamwork thrives." },
  { icon: Award, title: "Leadership Opportunities", desc: "Take on leadership roles and help shape the future of the company." }
];

export default function CareersPage() {
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [departmentConfigs, setDepartmentConfigs] = useState<DepartmentFormConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Smooth-scroll to a section and close the mobile menu
  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const unsubJobs = subscribeToActiveJobs((data) => {
      setAllJobs(data);
      setLoading(false);
    });
    const unsubConfigs = subscribeToDepartmentForms((configs) => {
      setDepartmentConfigs(configs);
    });
    return () => {
      unsubJobs();
      unsubConfigs();
    };
  }, []);

  // Check if a department has hiring enabled (default to true if no config)
  const isDepartmentHiring = (dept: Department): boolean => {
    const config = departmentConfigs.find(c => c.department === dept);
    return config?.isHiring !== false;
  };

  // Filter jobs to only show those from departments that are hiring
  const jobs = allJobs.filter(job => isDepartmentHiring(job.department));

  // Filter jobs
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept === "all" || job.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  // Get departments with jobs
  const departmentsWithJobs = DEPARTMENTS.filter((dept) =>
    jobs.some((job) => job.department === dept)
  );

  const handleApplyClick = (jobId: string) => {
    setApplyingJobId(jobId);
    setShowApplyModal(true);
  };

  return (
    <div className="min-h-screen bg-white">
      <Toaster position="top-center" />

      {/* ===== Navbar ===== */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <button onClick={() => scrollToSection("home")} className="flex items-center gap-2">
              <img src={ASSETS.logo} alt="Anveshan" className="h-8 w-auto" />
            </button>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className="text-gray-600 hover:text-[#235a49] font-medium transition-colors"
                >
                  {link.label}
                </button>
              ))}
            </div>

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 text-gray-600"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className="block w-full text-left px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
              >
                {link.label}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* ===== Home / Hero ===== */}
      <section id="home" className="scroll-mt-16 relative">
        <div className="relative h-[60vh] min-h-[420px] w-full overflow-hidden">
          <img src={ASSETS.hero} alt="Anveshan farms" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 h-full flex flex-col justify-center">
            <div className="max-w-2xl text-white">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-4">
                Build a career rooted in purpose
              </h1>
              <p className="text-lg sm:text-xl text-gray-100 mb-8 max-w-xl">
                At Anveshan, we&apos;re bringing real food back to India &mdash; one farmer,
                one family at a time. Come grow with us.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => scrollToSection("jobs")}
                  className="inline-flex items-center gap-2 bg-[#f5a623] hover:bg-[#e0951a] text-white px-6 py-3 rounded-xl font-semibold transition-colors shadow-lg"
                >
                  View Open Positions
                  <ArrowRight className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-3 text-sm">
                  <span className="flex items-center gap-2 bg-white/15 backdrop-blur px-4 py-2 rounded-full">
                    <Briefcase className="w-4 h-4" />
                    {jobs.length} Open Positions
                  </span>
                  <span className="hidden sm:flex items-center gap-2 bg-white/15 backdrop-blur px-4 py-2 rounded-full">
                    <Building2 className="w-4 h-4" />
                    {departmentsWithJobs.length} Departments
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== About us ===== */}
      <section id="about" className="scroll-mt-16">
        {/* Founder's Note */}
        <div className="bg-[#235a49] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="text-3xl font-bold text-[#f5a623] mb-6">Founder&apos;s Note</h2>
              <div className="space-y-4 text-emerald-50 leading-relaxed">
                <p>Anveshan wasn&apos;t born in a boardroom. It started with a memory. Of ghee that filled the house with aroma. Of cold-pressed oil that poured from steel cans. Of food that was deeply personal.</p>
                <p>By 2020, most of it had vanished. In its place were processed, polished, packaged imitations. The gap between what we ate and what we trusted kept growing.</p>
                <p>So we left our jobs. Went back to the villages. Sat with farmers. Set up our own micro-units. One cow. One kolhu. One farmer. One family at a time. And just like that, Anveshan began.</p>
              </div>
            </div>
            <img src={ASSETS.founders} alt="Anveshan founders" className="rounded-2xl w-full object-cover shadow-xl" />
          </div>
        </div>

        {/* The Anveshan Way */}
        <div className="bg-[#faf7ef]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-10 items-center">
            <div className="order-2 lg:order-1">
              <h2 className="text-3xl font-bold text-[#235a49] mb-6">The Anveshan Way</h2>
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>Our model is simple. Source the best. Process with care. Test like scientists.</p>
                <p>We use only native seeds and indigenous breeds. Every batch is made in small, rural units run by farmer families. No brokers. No blending. No shortcuts.</p>
                <p>We run 17-plus quality tests per batch. From A2 protein to heavy metals. From SNF to pesticide traces. Because purity is a promise that should come with proof.</p>
                <p>When a batch sells out, we pause. No overproduction. No rush. Just like harvests, we let food take its time.</p>
              </div>
            </div>
            <img src={ASSETS.quality} alt="Anveshan quality testing" className="order-1 lg:order-2 rounded-2xl w-full object-cover shadow-md" />
          </div>
        </div>

        {/* What We're Fixing */}
        <div className="bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-10 items-center">
            <img src={ASSETS.fixing} alt="Anveshan farmers" className="rounded-2xl w-full object-cover shadow-md" />
            <div>
              <h2 className="text-3xl font-bold text-[#235a49] mb-6">What We&apos;re Fixing</h2>
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>Most brands still follow the old commodity model. Produce is bought in bulk. Mixed across farms. Processed in heat. Stored in plastic. Tested for shelf life, not nutrition.</p>
                <p>This model pushes farmers out. And pulls quality down. We built Anveshan to change that.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== All Jobs ===== */}
      <section id="jobs" className="scroll-mt-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Current Openings</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Explore live opportunities across our teams. New roles appear here in real time.
            </p>
          </div>

          {/* Search and Filter */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8 relative z-10">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search jobs by title or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#235a49] focus:border-transparent"
                />
              </div>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#235a49] focus:border-transparent min-w-[200px]"
              >
                <option value="all">All Departments</option>
                {departmentsWithJobs.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Department Tabs */}
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedDept("all")}
              className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 ease-in-out transform ${
                selectedDept === "all"
                  ? "bg-[#235a49] text-white shadow-lg shadow-[#235a49]/30 scale-100"
                  : "bg-white text-gray-600 hover:bg-gray-50 hover:scale-105 hover:shadow-md border border-gray-200"
              }`}
            >
              All Jobs ({jobs.length})
            </button>
            {departmentsWithJobs.map((dept) => {
              const count = jobs.filter((j) => j.department === dept).length;
              return (
                <button
                  key={dept}
                  onClick={() => setSelectedDept(dept)}
                  className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 ease-in-out transform ${
                    selectedDept === dept
                      ? "bg-[#235a49] text-white shadow-lg shadow-[#235a49]/30 scale-100"
                      : "bg-white text-gray-600 hover:bg-gray-50 hover:scale-105 hover:shadow-md border border-gray-200"
                  }`}
                >
                  {dept} ({count})
                </button>
              );
            })}
          </div>

          {/* Jobs Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#235a49]"></div>
            </div>
          ) : filteredJobs.length > 0 ? (
            <div className="grid gap-6">
              {filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:border-[#235a49]/30 transition-all group"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 bg-[#bbdfcd] rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-[#235a49] transition-colors">
                          <Briefcase className="w-7 h-7 text-[#235a49] group-hover:text-white transition-colors" />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900 group-hover:text-[#235a49] transition-colors">
                            {job.title}
                          </h3>
                          <div className="flex flex-wrap items-center gap-3 mt-2">
                            <span className="flex items-center gap-1.5 text-sm text-gray-500">
                              <Building2 className="w-4 h-4" />
                              {job.department}
                            </span>
                            <span className="flex items-center gap-1.5 text-sm text-gray-500">
                              <MapPin className="w-4 h-4" />
                              {job.location}
                            </span>
                            <span className="flex items-center gap-1.5 text-sm text-gray-500">
                              <Clock className="w-4 h-4" />
                              {job.type}
                            </span>
                            {job.salary && (
                              <span className="flex items-center gap-1.5 text-sm text-green-600">
                                <DollarSign className="w-4 h-4" />
                                {job.salary}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-600 mt-4 line-clamp-2">
                        {job.description}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-4">
                        {job.skills.slice(0, 5).map((skill) => (
                          <span
                            key={skill}
                            className="text-sm text-[#235a49] bg-[#bbdfcd] px-3 py-1 rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                        {job.skills.length > 5 && (
                          <span className="text-sm text-gray-500">
                            +{job.skills.length - 5} more
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setSelectedJob(job)}
                        className="px-5 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleApplyClick(job.id)}
                        className="px-5 py-2.5 bg-[#235a49] text-white rounded-xl hover:bg-[#1a4437] transition-colors font-medium flex items-center gap-2"
                      >
                        Apply Now
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
              <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No jobs found
              </h3>
              <p className="text-gray-500">
                {searchQuery || selectedDept !== "all"
                  ? "Try adjusting your search or filters"
                  : "Check back later for new opportunities"}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ===== Our Benefits ===== */}
      <section id="benefits" className="scroll-mt-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Why Anveshan</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              We invest in our people. Here&apos;s what you can look forward to as part of the Anveshan team.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
                >
                  <div className="w-14 h-14 rounded-full bg-[#bbdfcd]/50 border-2 border-[#235a49]/30 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-[#235a49]" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{b.title}</h3>
                  <p className="text-gray-500 leading-relaxed">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="bg-[#1a4437] text-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <img src={ASSETS.logo} alt="Anveshan" className="h-8 w-auto brightness-0 invert" />
          <p className="text-sm text-emerald-200/80">
            &copy; {new Date().getFullYear()} Anveshan. Real food, rooted in purpose.
          </p>
          <div className="flex gap-6 text-sm">
            {NAV_LINKS.map((link) => (
              <button key={link.id} onClick={() => scrollToSection(link.id)} className="hover:text-white transition-colors">
                {link.label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      {/* Job Details Modal */}
      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onApply={() => {
            setSelectedJob(null);
            handleApplyClick(selectedJob.id);
          }}
        />
      )}

      {/* Apply Modal */}
      {showApplyModal && applyingJobId && (
        <ApplyModal
          jobId={applyingJobId}
          onClose={() => {
            setShowApplyModal(false);
            setApplyingJobId(null);
          }}
        />
      )}
    </div>
  );
}

// Job Details Modal Component
function JobDetailsModal({
  job,
  onClose,
  onApply
}: {
  job: Job;
  onClose: () => void;
  onApply: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">{job.title}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {/* Meta Info */}
          <div className="flex flex-wrap gap-3 mb-6">
            <span className="flex items-center gap-1.5 text-sm bg-[#bbdfcd] text-[#235a49] px-3 py-1.5 rounded-lg">
              <Building2 className="w-4 h-4" />
              {job.department}
            </span>
            <span className="flex items-center gap-1.5 text-sm bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg">
              <MapPin className="w-4 h-4" />
              {job.location}
            </span>
            <span className="flex items-center gap-1.5 text-sm bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg">
              <Clock className="w-4 h-4" />
              {job.type}
            </span>
            {job.salary && (
              <span className="flex items-center gap-1.5 text-sm bg-green-50 text-green-600 px-3 py-1.5 rounded-lg">
                <DollarSign className="w-4 h-4" />
                {job.salary}
              </span>
            )}
          </div>

          {/* Description */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Job Description</h3>
            <p className="text-gray-600 whitespace-pre-line">{job.description}</p>
          </div>

          {/* Skills */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Required Skills</h3>
            <div className="flex flex-wrap gap-2">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="text-sm text-[#235a49] bg-[#bbdfcd] px-3 py-1.5 rounded-lg"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Requirements */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 p-4 rounded-xl">
              <div className="flex items-center gap-2 text-gray-700 mb-1">
                <GraduationCap className="w-5 h-5" />
                <span className="font-medium">Education</span>
              </div>
              <p className="text-gray-600">{job.education}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl">
              <div className="flex items-center gap-2 text-gray-700 mb-1">
                <Clock className="w-5 h-5" />
                <span className="font-medium">Experience</span>
              </div>
              <p className="text-gray-600">{job.experience}</p>
            </div>
          </div>

          {/* Apply Button */}
          <button
            onClick={onApply}
            className="w-full bg-[#235a49] text-white py-3 rounded-xl hover:bg-[#1a4437] transition-colors font-medium flex items-center justify-center gap-2"
          >
            <Send className="w-5 h-5" />
            Apply for this Position
          </button>
        </div>
      </div>
    </div>
  );
}

// Google Apps Script URL for file upload - Replace with your deployed script URL
const GOOGLE_SCRIPT_URL = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || "";

// Apply Modal Component with Custom Fields
function ApplyModal({
  jobId,
  onClose
}: {
  jobId: string;
  onClose: () => void;
}) {
  const [job, setJob] = useState<Job | null>(null);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    candidateName: "",
    email: "",
    phone: "",
    resumeLink: "",
    coverLetter: ""
  });
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string | boolean>>({});

  // Upload file to Google Drive via Apps Script
  const uploadToGoogleDrive = async (file: File, candidateName: string, jobTitle: string): Promise<string> => {
    if (!GOOGLE_SCRIPT_URL) {
      throw new Error("Google Script URL not configured");
    }

    const reader = new FileReader();

    return new Promise((resolve, reject) => {
      reader.onload = async () => {
        try {
          const base64Data = (reader.result as string).split(",")[1];

          const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            headers: {
              "Content-Type": "text/plain",
            },
            body: JSON.stringify({
              action: "uploadResume",
              fileName: file.name,
              mimeType: file.type,
              fileData: base64Data,
              candidateName: candidateName || "Candidate",
              jobTitle: jobTitle || "Position"
            })
          });

          const result = await response.json();

          if (result.success && result.fileUrl) {
            resolve(result.fileUrl);
          } else {
            reject(new Error(result.error || "Upload failed"));
          }
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });
  };

  // Handle file selection and upload
  const handleFileSelect = async (file: File) => {
    setResumeFile(file);

    // If Google Script is configured, auto-upload
    if (GOOGLE_SCRIPT_URL) {
      setUploadingFile(true);
      try {
        const driveLink = await uploadToGoogleDrive(
          file,
          formData.candidateName || "Candidate",
          job?.title || "Position"
        );
        setFormData(prev => ({ ...prev, resumeLink: driveLink }));
        toast.success("Resume uploaded successfully!");
      } catch (error) {
        console.error("Upload error:", error);
        toast.error("Failed to upload. Please paste a link manually.");
      } finally {
        setUploadingFile(false);
      }
    }
  };

  useEffect(() => {
    const fetchJobAndFields = async () => {
      const jobData = await getJob(jobId);
      setJob(jobData);

      if (jobData) {
        // First check if job has custom fields, otherwise fall back to department config
        let fieldsToUse: CustomField[] = [];

        if (jobData.customFields && jobData.customFields.length > 0) {
          // Use job-level custom fields
          fieldsToUse = jobData.customFields;
        } else {
          // Fall back to department-level custom fields
          const deptConfig = await getDepartmentFormConfig(jobData.department);
          if (deptConfig?.customFields) {
            fieldsToUse = deptConfig.customFields;
          }
        }

        if (fieldsToUse.length > 0) {
          setCustomFields(fieldsToUse);
          // Initialize custom field values
          const initialValues: Record<string, string | boolean> = {};
          fieldsToUse.forEach(field => {
            if (field.type === "checkbox") {
              // For checkbox with options, initialize as empty string (will store comma-separated values)
              // For single checkbox without options, initialize as false
              initialValues[field.id] = field.options && field.options.length > 0 ? "" : false;
            } else {
              initialValues[field.id] = "";
            }
          });
          setCustomFieldValues(initialValues);
        }
      }

      setLoading(false);
    };
    fetchJobAndFields();
  }, [jobId]);

  const handleCustomFieldChange = (fieldId: string, value: string | boolean) => {
    setCustomFieldValues(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;

    setSubmitting(true);
    try {
      // Build application data - only include fields that have values
      const applicationData: {
        jobId: string;
        jobTitle: string;
        department: typeof job.department;
        candidateName: string;
        email: string;
        phone: string;
        resumeLink?: string;
        coverLetter?: string;
        customFieldValues: Record<string, string | boolean>;
      } = {
        jobId: job.id,
        jobTitle: job.title,
        department: job.department,
        candidateName: formData.candidateName,
        email: formData.email,
        phone: formData.phone,
        customFieldValues: customFieldValues
      };

      // Only add optional fields if they have values
      if (formData.resumeLink && formData.resumeLink.trim() !== "") {
        applicationData.resumeLink = formData.resumeLink;
      }
      if (formData.coverLetter && formData.coverLetter.trim() !== "") {
        applicationData.coverLetter = formData.coverLetter;
      }

      // Create application
      const applicationId = await createApplication(applicationData);

      console.log("Application created with ID:", applicationId);

      // Save form response to department subcollection
      try {
        await saveFormResponse(job.department, {
          applicationId,
          jobId: job.id,
          jobTitle: job.title,
          candidateName: formData.candidateName,
          email: formData.email,
          phone: formData.phone,
          fieldValues: customFieldValues
        });
        console.log("Form response saved");
      } catch (formResponseError) {
        console.error("Form response save failed (non-critical):", formResponseError);
        // Don't fail the whole submission - application is already created
      }

      toast.success("Application submitted successfully!");
      onClose();
    } catch (error: unknown) {
      console.error("Application submission failed:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast.error(`Failed to submit: ${errorMessage}`);
    } finally {
      setSubmitting(false);
    }
  };

  const renderCustomField = (field: CustomField) => {
    const value = customFieldValues[field.id];

    switch (field.type) {
      case "text":
      case "email":
      case "phone":
      case "number":
        return (
          <input
            type={field.type === "phone" ? "tel" : field.type}
            required={field.required}
            value={value as string}
            onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#235a49] focus:border-transparent"
            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
          />
        );

      case "textarea":
        return (
          <textarea
            required={field.required}
            rows={4}
            value={value as string}
            onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#235a49] focus:border-transparent resize-none"
            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
          />
        );

      case "dropdown":
        return (
          <select
            required={field.required}
            value={value as string}
            onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#235a49] focus:border-transparent"
          >
            <option value="">Select {field.label}</option>
            {field.options?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        );

      case "checkbox":
        // If field has options, render as multiple checkboxes
        if (field.options && field.options.length > 0) {
          const selectedValues: string[] = Array.isArray(value) ? value as string[] : [];
          return (
            <div className="space-y-2">
              {field.options.map((option) => (
                <label key={option} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedValues.includes(option)}
                    onChange={(e) => {
                      const newValues = e.target.checked
                        ? [...selectedValues, option]
                        : selectedValues.filter((v) => v !== option);
                      handleCustomFieldChange(field.id, newValues.join(","));
                    }}
                    className="w-5 h-5 text-[#235a49] border-gray-300 rounded focus:ring-[#235a49]"
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          );
        }
        // Single checkbox without options
        return (
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={value as boolean}
              onChange={(e) => handleCustomFieldChange(field.id, e.target.checked)}
              className="w-5 h-5 text-[#235a49] border-gray-300 rounded focus:ring-[#235a49]"
            />
            <span className="text-gray-700">{field.placeholder || "Yes"}</span>
          </label>
        );

      case "radio":
        return (
          <div className="space-y-2">
            {field.options?.map((option) => (
              <label key={option} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name={`radio-${field.id}`}
                  value={option}
                  checked={value === option}
                  onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
                  className="w-5 h-5 text-[#235a49] border-gray-300 focus:ring-[#235a49]"
                />
                <span className="text-gray-700">{option}</span>
              </label>
            ))}
          </div>
        );

      case "date":
        return (
          <input
            type="date"
            required={field.required}
            value={value as string}
            onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#235a49] focus:border-transparent"
          />
        );

      case "file":
        return (
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:border-[#235a49] transition-colors">
            <input
              type="file"
              id={`field-${field.id}`}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleCustomFieldChange(field.id, file.name);
                }
              }}
            />
            <label htmlFor={`field-${field.id}`} className="cursor-pointer">
              {value ? (
                <span className="text-[#235a49] font-medium">{value as string}</span>
              ) : (
                <>
                  <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600 text-sm">Click to upload</p>
                </>
              )}
            </label>
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  if (!job) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Apply Now</h2>
            <p className="text-gray-500 text-sm">{job.title} - {job.department}</p>
          </div>
          <button
            onClick={onClose}
            disabled={submitting}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Standard Fields */}
          <div className="space-y-5">
            <h3 className="font-semibold text-gray-800 text-sm uppercase tracking-wider">Personal Information</h3>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                required
                disabled={submitting}
                value={formData.candidateName}
                onChange={(e) =>
                  setFormData({ ...formData, candidateName: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#235a49] focus:border-transparent disabled:opacity-50"
                placeholder="John Doe"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                required
                disabled={submitting}
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#235a49] focus:border-transparent disabled:opacity-50"
                placeholder="john@example.com"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                disabled={submitting}
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#235a49] focus:border-transparent disabled:opacity-50"
                placeholder="+1 234 567 8900"
              />
            </div>
          </div>

          {/* Resume Section */}
          <div className="pt-4 border-t border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Resume *
            </label>

            {/* File Upload Area */}
            <div className="mb-4">
              <div
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                  uploadingFile
                    ? "border-[#235a49] bg-[#bbdfcd]"
                    : formData.resumeLink
                    ? "border-green-400 bg-green-50"
                    : "border-gray-200 hover:border-[#235a49]"
                }`}
              >
                <input
                  type="file"
                  id="resume-upload"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  disabled={submitting || uploadingFile}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file);
                  }}
                />
                <label htmlFor="resume-upload" className="cursor-pointer block">
                  {uploadingFile ? (
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="w-8 h-8 text-[#235a49] animate-spin" />
                      <p className="text-[#235a49] font-medium">Uploading to system...</p>
                      <p className="text-sm text-[#235a49]/70">Please wait</p>
                    </div>
                  ) : formData.resumeLink ? (
                    <div className="flex flex-col items-center gap-2">
                      <CheckCircle className="w-8 h-8 text-green-500" />
                      <p className="text-green-600 font-medium">
                        {resumeFile ? resumeFile.name : "Resume uploaded!"}
                      </p>
                      <p className="text-sm text-green-500">Click to change file</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="w-8 h-8 text-gray-400" />
                      <p className="text-gray-600 font-medium">Click to upload resume</p>
                      <p className="text-sm text-gray-400">PDF, DOC, DOCX (max 10MB)</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {/* OR Divider */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-gray-200"></div>
              <span className="text-xs text-gray-400 font-medium">OR PASTE LINK</span>
              <div className="flex-1 h-px bg-gray-200"></div>
            </div>

            {/* Manual Link Input */}
            <div className="flex items-center gap-2 mb-2">
              <LinkIcon className="w-4 h-4 text-gray-400" />
              <span className="text-xs text-gray-500">
                Paste your resume link from Google Drive, Dropbox, etc.
              </span>
            </div>
            <input
              type="url"
              disabled={submitting || uploadingFile}
              value={formData.resumeLink}
              onChange={(e) =>
                setFormData({ ...formData, resumeLink: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#235a49] focus:border-transparent disabled:opacity-50"
              placeholder="https://drive.google.com/file/d/your-resume-id/view"
            />
          </div>

          {/* Custom Fields Section */}
          {customFields.length > 0 && (
            <div className="pt-4 border-t border-gray-100">
              <h3 className="font-semibold text-gray-800 text-sm uppercase tracking-wider mb-4">
                Additional Information
              </h3>
              <div className="space-y-5">
                {customFields
                  .sort((a, b) => a.order - b.order)
                  .map((field) => (
                    <div key={field.id}>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {field.label} {field.required && "*"}
                      </label>
                      {renderCustomField(field)}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Cover Letter */}
          <div className="pt-4 border-t border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cover Letter (Optional)
            </label>
            <textarea
              rows={4}
              disabled={submitting}
              value={formData.coverLetter}
              onChange={(e) =>
                setFormData({ ...formData, coverLetter: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#235a49] focus:border-transparent resize-none disabled:opacity-50"
              placeholder="Tell us why you're interested in this role..."
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting || !formData.resumeLink}
            className="w-full bg-[#235a49] text-white py-3 rounded-xl hover:bg-[#1a4437] transition-colors font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Submit Application
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
