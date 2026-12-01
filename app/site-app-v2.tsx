"use client";
import React, { ChangeEvent, useEffect, useRef, useState } from "react";
import { serviceEditorial, galleryCaptions, aboutStory, testimonials } from "../lib/apex-editorial";
import {apexTourAction} from "../components/guided-demo-tour";
type PriceMode = "Fixed" | "Starting at" | "Range" | "Quote required";
type Service = {
    id: string;
    slug: string;
    name: string;
    short: string;
    overview: string;
    benefits: string[];
    price: string;
    priceMode: PriceMode;
    published: boolean;
    image: string;
    packages: {
        id: string;
        name: string;
        price: string;
        features: string[];
    }[];
};
type Customer = {
    id: string;
    name: string;
    email: string;
    phone: string;
    notes: string;
    archived?: boolean;
};
type Vehicle = {
    id: string;
    customerId: string;
    year: string;
    make: string;
    model: string;
    color: string;
    details: string;
    photo?: string;
    archived?: boolean;
};
type RequestRec = {
    id: string;
    customerId: string;
    vehicleId: string;
    serviceIds: string[];
    status: string;
    preferred: string;
    photos: string[];
    notes: string;
    created: string;
    archived?: boolean;
};
type QuoteLine = {
    id: string;
    kind: "Service" | "Package" | "Add-on" | "Labor" | "Material";
    label: string;
    qty: number;
    unit: number;
    taxable: boolean;
};
type QuoteSnapshot = {
    version: number;
    status: string;
    lines: QuoteLine[];
    discount: number;
    taxRate: number;
    total: number;
    created: string;
};
type Quote = {
    id: string;
    requestId?: string;
    customerId: string;
    vehicleId: string;
    status: "Draft" | "Ready to Send" | "Sent" | "Viewed" | "Approved" | "Declined" | "Expired" | "Superseded";
    version: number;
    lines: QuoteLine[];
    discount: number;
    taxRate: number;
    total?: number;
    notes: string;
    internalNotes: string;
    expires: string;
    duration: string;
    history: QuoteSnapshot[];
    archived?: boolean;
};
type Appointment = {
    id: string;
    jobId: string;
    customerId?: string;
    vehicleId: string;
    quoteId?: string;
    serviceIds?: string[];
    technicianId: string;
    start: string;
    duration: number;
    location: string;
    status: string;
    notes: string;
};
type SessionPhoto = {
    id: string;
    name: string;
    data: string;
    caption: string;
    category: "Check-in" | "Before service" | "Work progress" | "Quality inspection" | "Completed work";
    originalBytes?: number;
    optimizedBytes?: number;
};
type Job = {
    id: string;
    quoteId: string;
    customerId: string;
    vehicleId: string;
    technicianId: string;
    status: string;
    appointmentId?: string;
    serviceIds: string[];
    checklist: {
        label: string;
        done: boolean;
    }[];
    notes: string[];
    photos: SessionPhoto[];
    statusHistory?: {
        status: string;
        time: string;
        actor: string;
        note?: string;
    }[];
    archived?: boolean;
};
type Invoice = {
    id: string;
    jobId: string;
    customerId: string;
    lines: {
        label: string;
        amount: number;
    }[];
    total: number;
    status: "Unpaid" | "Partially paid" | "Paid" | "Refunded";
    created: string;
};
type Transaction = {
    id: string;
    invoiceId: string;
    type: "Payment" | "Refund";
    amount: number;
    date: string;
    note: string;
};
type Message = {
    id: string;
    customerId: string;
    recordType: string;
    recordId: string;
    channel: "Email" | "SMS";
    template: string;
    body: string;
    date: string;
    actor: string;
};
type GalleryProject = {
    id: string;
    title: string;
    service: string;
    vehicleType: string;
    description: string;
    image: string;
    beforeImage?: string;
    afterImage?: string;
    published: boolean;
    featured: boolean;
    archived: boolean;
    position: number;
    crop: number;
};
type Permission = {
    area: string;
    actions: string[];
};
type TeamMember = {
    id: string;
    name: string;
    email: string;
    role: string;
    status: "Active" | "Pending" | "Revoked";
    permissions: Permission[];
};
type Audit = {
    id: string;
    time: string;
    actor: string;
    workspace: string;
    action: string;
    record: string;
    before?: string;
    after?: string;
};
type DemoState = {
    services: Service[];
    customers: Customer[];
    vehicles: Vehicle[];
    requests: RequestRec[];
    quotes: Quote[];
    appointments: Appointment[];
    jobs: Job[];
    invoices: Invoice[];
    transactions: Transaction[];
    messages: Message[];
    gallery: GalleryProject[];
    team: TeamMember[];
    audit: Audit[];
    cms: {
        heroTitle: string;
        heroBody: string;
        heroImage: string;
        about: string;
        mission: string;
        motto: string;
        contact: string;
        hours: string;
        published: boolean;
        crop: number;
    };
};
const services: Service[] = [
    { id: "svc-tint", slug: "window-tint", name: "Window Tint", short: serviceEditorial["svc-tint"].short, overview: serviceEditorial["svc-tint"].overview, benefits: ["Heat and glare control", "UV protection", "Refined privacy"], price: "From $349", priceMode: "Starting at", published: true, image: "/gallery-window-tint-after-v3.jpg", packages: [{ id: "pkg-tint-signature", name: "Signature", price: "From $449", features: ["Side and rear glass", "Ceramic film", "Edge inspection"] }, { id: "pkg-tint-complete", name: "Complete Cabin", price: "$649–$799", features: ["Signature coverage", "Windshield option", "Sunroof option"] }] },
    { id: "svc-detail", slug: "interior-exterior-detailing", name: "Interior & Exterior Detailing", short: serviceEditorial["svc-detail"].short, overview: serviceEditorial["svc-detail"].overview, benefits: ["Deep cabin care", "Safe exterior decontamination", "Finish preservation"], price: "From $295", priceMode: "Starting at", published: true, image: "/gallery-exterior-detail-after-v3.jpg", packages: [{ id: "pkg-detail-studio", name: "Studio Reset", price: "From $295", features: ["Interior detail", "Exterior detail", "Glass and trim"] }, { id: "pkg-detail-reserve", name: "Reserve Detail", price: "$595–$795", features: ["Deep material care", "Paint decontamination", "Protection finish"] }] },
    { id: "svc-ceramic", slug: "ceramic-coating", name: "Ceramic Coating", short: serviceEditorial["svc-ceramic"].short, overview: serviceEditorial["svc-ceramic"].overview, benefits: ["Hydrophobic protection", "Deeper gloss", "Simpler maintenance"], price: "From $1,295", priceMode: "Starting at", published: true, image: "/gallery-ceramic-coating-after-v3.jpg", packages: [{ id: "pkg-ceramic-3", name: "3-Year Studio", price: "From $1,295", features: ["One-step refinement", "Paint coating", "Care review"] }, { id: "pkg-ceramic-5", name: "5-Year Reserve", price: "From $1,595", features: ["Multi-stage prep", "Paint and wheel faces", "Annual inspection"] }] },
    { id: "svc-ppf", slug: "paint-protection-film", name: "Paint Protection Film", short: serviceEditorial["svc-ppf"].short, overview: serviceEditorial["svc-ppf"].overview, benefits: ["Rock-chip defense", "Self-healing surface", "Wrapped edges where practical"], price: "Inspection required", priceMode: "Quote required", published: true, image: "/gallery-paint-protection-film-after-v3.jpg", packages: [{ id: "pkg-ppf-track", name: "Track Pack", price: "Custom quote", features: ["Full front", "Mirrors", "Rocker impact zones"] }, { id: "pkg-ppf-full", name: "Full Body", price: "Custom quote", features: ["Complete painted surfaces", "Wrapped edges", "Final inspection"] }] },
    { id: "svc-correction", slug: "paint-correction", name: "Paint Correction", short: serviceEditorial["svc-correction"].short, overview: serviceEditorial["svc-correction"].overview, benefits: ["Reduced swirls and haze", "Improved reflection clarity", "Foundation for protection"], price: "$695–$1,495", priceMode: "Range", published: true, image: "/gallery-paint-correction-after-v3.jpg", packages: [{ id: "pkg-correct-one", name: "Clarity Enhancement", price: "From $695", features: ["Paint inspection", "One-step polish", "Finish protection"] }, { id: "pkg-correct-multi", name: "Multi-Stage Correction", price: "$1,095–$1,495", features: ["Test section", "Two-stage correction", "Panel review"] }] },
    { id: "svc-restore", slug: "interior-restoration", name: "Interior Restoration", short: serviceEditorial["svc-restore"].short, overview: serviceEditorial["svc-restore"].overview, benefits: ["Leather rejuvenation", "Stain and odor treatment", "Trim revival"], price: "Inspection required", priceMode: "Quote required", published: true, image: "/gallery-interior-restoration-after-v3.jpg", packages: [{ id: "pkg-restore-cabin", name: "Cabin Revival", price: "Custom quote", features: ["Condition assessment", "Deep material cleaning", "Targeted restoration"] }, { id: "pkg-restore-preserve", name: "Preservation Plan", price: "Custom quote", features: ["Restoration", "UV protection", "Care plan"] }] }
];
const basePermissions = (areas: string[], actions = ["View", "Create", "Edit"]): Permission[] => areas.map(area => ({ area, actions: [...actions] }));
const allAreas = ["Today", "Requests", "Quotes", "Jobs", "Scheduling", "Customers", "Vehicles", "Services & Packages", "Gallery", "Website Content", "Invoices", "Payments", "Finances", "Audit History", "Team & Access", "Settings", "Demo Reset"];
const fullActions = ["View", "Create", "Edit", "Send", "Approve", "Publish", "Archive", "Delete", "Manage"];
const initialState: DemoState = {
    services,
    customers: [{ id: "cus-maya", name: "Maya Chen", email: "maya.chen@example.test", phone: "(555) 014-2120", notes: "Prefers morning drop-off." }, { id: "cus-jordan", name: "Jordan Ellis", email: "jordan.ellis@example.test", phone: "(555) 014-8804", notes: "Ask before applying scented cabin products." }],
    vehicles: [{ id: "veh-orion", customerId: "cus-maya", year: "2023", make: "Orion", model: "GT", color: "Graphite", details: "Daily driver · garaged" }, { id: "veh-northstar", customerId: "cus-maya", year: "2019", make: "Northstar", model: "LX", color: "Warm White", details: "Weekend vehicle" }, { id: "veh-aster", customerId: "cus-jordan", year: "2021", make: "Aster", model: "Touring", color: "Pearl", details: "Corrected paint · coated in 2025" }],
    requests: [{ id: "APEX-R-1047", customerId: "cus-maya", vehicleId: "veh-orion", serviceIds: ["svc-ceramic", "svc-tint"], status: "Quote prepared", preferred: "Oct 14 · Morning · Flexible", photos: ["sample-front-quarter.jpg", "sample-paint-closeup.jpg"], notes: "Light hood swirls and cabin heat concern.", created: "Oct 8 · 8:54 AM" }, { id: "APEX-R-1046", customerId: "cus-jordan", vehicleId: "veh-aster", serviceIds: ["svc-correction", "svc-ceramic"], status: "Converted to job", preferred: "Oct 8 · 9:00 AM", photos: [], notes: "Annual coating refresh.", created: "Oct 2 · 2:18 PM" }],
    quotes: [{ id: "APEX-Q-1047", requestId: "APEX-R-1047", customerId: "cus-maya", vehicleId: "veh-orion", status: "Sent", version: 2, lines: [{ id: "ql-1", kind: "Package", label: "5-Year Reserve Ceramic Coating", qty: 1, unit: 1595, taxable: true }, { id: "ql-2", kind: "Service", label: "Signature Ceramic Window Tint", qty: 1, unit: 449, taxable: true }], discount: 0, taxRate: 5.08, notes: "Final scope follows in-person inspection.", internalNotes: "Customer asked about windshield option.", expires: "Oct 18, 2026", duration: "2–3 days", history: [{ version: 1, status: "Superseded", lines: [{ id: "ql-old", kind: "Package", label: "3-Year Studio Ceramic Coating", qty: 1, unit: 1295, taxable: true }], discount: 0, taxRate: 5.08, total: 1360.79, created: "Oct 7" }] }, { id: "APEX-Q-1042", requestId: "APEX-R-1046", customerId: "cus-jordan", vehicleId: "veh-aster", status: "Approved", version: 1, lines: [{ id: "ql-3", kind: "Service", label: "Clarity Enhancement", qty: 1, unit: 695, taxable: true }, { id: "ql-4", kind: "Package", label: "3-Year Studio Coating", qty: 1, unit: 1295, taxable: true }], discount: 100, taxRate: 5, total: 0, notes: "Approved demonstration quote.", internalNotes: "Schedule with Alex.", expires: "Oct 12, 2026", duration: "2 days", history: [] }, { id: "APEX-Q-1039", customerId: "cus-maya", vehicleId: "veh-northstar", status: "Approved", version: 1, lines: [{ id: "ql-5", kind: "Package", label: "Signature Ceramic Window Tint", qty: 1, unit: 449, taxable: true }], discount: 0, taxRate: 5, total: 0, notes: "Approved fictional tint quote.", internalNotes: "Schedule with Morgan.", expires: "Oct 16, 2026", duration: "3 hours", history: [] }],
    appointments: [{ id: "APT-2048", jobId: "APEX-J-2048", customerId: "cus-jordan", vehicleId: "veh-aster", quoteId: "APEX-Q-1042", serviceIds: ["svc-correction", "svc-ceramic"], technicianId: "tm-alex", start: "2026-10-08T09:00", duration: 240, location: "Studio drop-off", status: "Checked in", notes: "Walk-around completed." }, { id: "APT-2050", jobId: "APEX-J-2050", customerId: "cus-maya", vehicleId: "veh-northstar", quoteId: "APEX-Q-1039", serviceIds: ["svc-tint"], technicianId: "tm-morgan", start: "2026-10-09T13:30", duration: 180, location: "Studio drop-off", status: "Confirmed", notes: "Customer requested shaded parking." }],
    jobs: [{ id: "APEX-J-2048", quoteId: "APEX-Q-1042", customerId: "cus-jordan", vehicleId: "veh-aster", technicianId: "tm-alex", status: "Quality Check", appointmentId: "APT-2048", serviceIds: ["svc-correction", "svc-ceramic"], checklist: [{ label: "Condition documented", done: true }, { label: "Correction complete", done: true }, { label: "Coating applied", done: true }, { label: "Final lighting inspection", done: false }], notes: ["Coating cure is on schedule."], photos: [{ id: "photo-2048-1", name: "Studio progress", data: "/gallery-ceramic-coating-after-v3.jpg", caption: "Coating curing under studio lights.", category: "Work progress" }], statusHistory: [{ status: "Vehicle Checked In", time: "Oct 8 · 9:00 AM", actor: "Alex Rivera" }, { status: "Work In Progress", time: "Oct 8 · 9:18 AM", actor: "Alex Rivera" }, { status: "Quality Check", time: "Oct 8 · 10:42 AM", actor: "Alex Rivera" }] }, { id: "APEX-J-2050", quoteId: "APEX-Q-1039", customerId: "cus-maya", vehicleId: "veh-northstar", technicianId: "tm-morgan", status: "Appointment Scheduled", appointmentId: "APT-2050", serviceIds: ["svc-tint"], checklist: [{ label: "Film selection confirmed", done: false }, { label: "Glass prepared", done: false }, { label: "Install inspected", done: false }], notes: [], photos: [], statusHistory: [{ status: "Appointment Scheduled", time: "Oct 7 · 4:10 PM", actor: "Dana Ruiz" }] }],
    invoices: [{ id: "APEX-I-2048", jobId: "APEX-J-2048", customerId: "cus-jordan", lines: [{ label: "Paint Correction", amount: 695 }, { label: "3-Year Studio Coating", amount: 1295 }, { label: "Demonstration tax", amount: 94.5 }], total: 2084.5, status: "Partially paid", created: "Oct 8" }, { id: "APEX-I-2031", jobId: "APEX-J-2031", customerId: "cus-maya", lines: [{ label: "Studio Reset Detail", amount: 395 }], total: 395, status: "Paid", created: "Sep 26" }],
    transactions: [{ id: "TX-8001", invoiceId: "APEX-I-2048", type: "Payment", amount: 500, date: "Oct 8 · 10:02 AM", note: "Simulated deposit" }, { id: "TX-7992", invoiceId: "APEX-I-2031", type: "Payment", amount: 395, date: "Sep 26 · 4:12 PM", note: "Simulated card payment" }, { id: "TX-7988", invoiceId: "APEX-I-2029", type: "Refund", amount: 75, date: "Sep 20 · 1:40 PM", note: "Simulated service adjustment" }],
    messages: [{ id: "MSG-1", customerId: "cus-jordan", recordType: "Appointment", recordId: "APT-2048", channel: "SMS", template: "Appointment confirmation", body: "Your fictional APEX appointment is confirmed for Oct 8 at 9:00 AM.", date: "Oct 7 · 3:15 PM", actor: "Dana Ruiz" }],
    gallery: [
        ["gal-tint", "Cooler cabin study", "Window Tint", "Sedan", "Ceramic tint refines privacy and cabin comfort.", "/gallery-window-tint-before-v3.jpg", "/gallery-window-tint-after-v3.jpg"],
        ["gal-tint-suv", "Quiet cabin profile", "Window Tint", "SUV", "Restrained ceramic tint softens glare without hiding the vehicle’s lines.", "/gallery-window-tint-suv-v4-before.jpg", "/gallery-window-tint-suv-v4-after.jpg"],
        ["gal-interior", "Cabin reset", "Interior Detailing", "SUV", "Material-safe detailing restores clean texture and finish.", "/gallery-interior-detail-before-v3.jpg", "/gallery-interior-detail-after-v3.jpg"],
        ["gal-interior-sedan", "Daily-driver cabin reset", "Interior Detailing", "Sedan", "A thorough interior detail removes everyday buildup while preserving natural material finishes.", "/gallery-interior-detail-sedan-v4-before.jpg", "/gallery-interior-detail-sedan-v4-after.jpg"],
        ["gal-exterior", "Silver finish reset", "Exterior Detailing", "Sedan", "Decontamination and finish care bring back crisp reflections.", "/gallery-exterior-detail-before-v3.jpg", "/gallery-exterior-detail-after-v3.jpg"],
        ["gal-exterior-crossover", "Road-film recovery", "Exterior Detailing", "Crossover", "Safe washing, wheel care, and finish refinement restore a composed studio-ready surface.", "/gallery-exterior-detail-crossover-v4-before.jpg", "/gallery-exterior-detail-crossover-v4-after.jpg"],
        ["gal-ceramic", "Deep blue protection", "Ceramic Coating", "Coupe", "Preparation and coating create richer gloss and easier upkeep.", "/gallery-ceramic-coating-before-v3.jpg", "/gallery-ceramic-coating-after-v3.jpg"],
        ["gal-ceramic-suv", "Graphite hydrophobic finish", "Ceramic Coating", "SUV", "A measured coating finish deepens reflections and adds believable water behavior.", "/gallery-ceramic-coating-suv-v4-before.jpg", "/gallery-ceramic-coating-suv-v4-after.jpg"],
        ["gal-correction", "Inspection-light clarity", "Paint Correction", "Coupe", "Measured polishing reduces swirls while protecting paint health.", "/gallery-paint-correction-before-v3.jpg", "/gallery-paint-correction-after-v3.jpg"],
        ["gal-correction-classic", "Burgundy clarity study", "Paint Correction", "Classic Coupe", "Controlled polishing clears oxidation haze while retaining authentic vintage character.", "/gallery-paint-correction-classic-v4-before.jpg", "/gallery-paint-correction-classic-v4-after.jpg"],
        ["gal-ppf", "Front-end preservation", "Paint Protection Film", "Crossover", "Near-invisible film protects high-impact painted surfaces.", "/gallery-paint-protection-film-before-v3.jpg", "/gallery-paint-protection-film-after-v3.jpg"],
        ["gal-restore", "Leather revival", "Interior Restoration", "Classic Coupe", "Careful restoration revives suppleness without erasing character.", "/gallery-interior-restoration-before-v3.jpg", "/gallery-interior-restoration-after-v3.jpg"]
    ].map((x, i) => ({ id: x[0], title: x[1], service: x[2], vehicleType: x[3], description: galleryCaptions[x[0]] || x[4], image: x[6], beforeImage: x[5], afterImage: x[6], published: true, featured: i < 4, archived: false, position: i, crop: 50 })) as GalleryProject[],
    team: [{ id: "tm-owner", name: "Dana Ruiz", email: "dana@example.test", role: "Owner", status: "Active", permissions: allAreas.map(area => ({ area, actions: [...fullActions] })) }, { id: "tm-alex", name: "Alex Rivera", email: "alex@example.test", role: "Technician", status: "Active", permissions: basePermissions(["Today", "Jobs"], ["View", "Edit"]) }, { id: "tm-morgan", name: "Morgan Lee", email: "morgan@example.test", role: "Technician", status: "Active", permissions: basePermissions(["Today", "Jobs"], ["View", "Edit"]) }, { id: "tm-riley", name: "Riley Brooks", email: "riley@example.test", role: "Website Editor", status: "Pending", permissions: basePermissions(["Services & Packages", "Gallery", "Website Content"], ["View", "Edit", "Publish"]) }],
    audit: [{ id: "AUD-1", time: "Oct 8 · 10:42 AM", actor: "Alex Rivera", workspace: "Jobs", action: "Moved job to Quality Check", record: "APEX-J-2048", before: "Work In Progress", after: "Quality Check" }, { id: "AUD-2", time: "Oct 8 · 9:18 AM", actor: "Dana Ruiz", workspace: "Quotes", action: "Created quote revision 2", record: "APEX-Q-1047", before: "Version 1", after: "Version 2" }, { id: "AUD-3", time: "Oct 8 · 8:54 AM", actor: "Demo visitor", workspace: "Requests", action: "Created estimate request", record: "APEX-R-1047" }],
    cms: { heroTitle: "YOUR VEHICLE. OUR STANDARD.", heroBody: "Clearer glass. Sharper reflections. A cabin that feels like yours again. Thoughtful protection and finish work, shaped around the vehicle you drive.", heroImage: "/apex-hero.png", about: "A fictional studio for people who notice the details: the edge of a film, the clarity of a reflection, the feel of a freshly restored cabin.", mission: "Care for the finish. Respect the vehicle. Explain the work.", motto: "PRECISION IN EVERY DETAIL.", contact: "Fictional Modesto, California · (555) 010-APEX", hours: "Mon–Fri 8–6 · Sat by appointment", published: true, crop: 50 }
};
initialState.quotes.push({ id: "APEX-Q-1038", customerId: "cus-maya", vehicleId: "veh-orion", status: "Approved", version: 1, lines: [{ id: "ql-6", kind: "Service", label: "Signature Ceramic Window Tint", qty: 1, unit: 449, taxable: true }], discount: 0, taxRate: 5, notes: "Approved fictional quote awaiting scheduling.", internalNotes: "Available for the create-appointment demonstration.", expires: "Oct 20, 2026", duration: "3 hours", history: [] });
const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const now = () => "Just now";
const quoteTotal = (q: Pick<Quote, "lines" | "discount" | "taxRate">) => { const subtotal = q.lines.reduce((a, l) => a + l.qty * l.unit, 0); const discounted = Math.max(0, subtotal - q.discount); const taxable = q.lines.filter(l => l.taxable).reduce((a, l) => a + l.qty * l.unit, 0); return Math.round((discounted + Math.max(0, taxable - q.discount) * (q.taxRate / 100)) * 100) / 100; };
const revenueByService = (s: DemoState) => s.services.map(service => { const amount = s.invoices.reduce((sum, invoice) => { const net = s.transactions.filter(t => t.invoiceId === invoice.id).reduce((a, t) => a + (t.type === "Payment" ? t.amount : -t.amount), 0); const serviceLines = invoice.lines.filter(l => { const x = l.label.toLowerCase(); if (service.id === "svc-tint")
    return x.includes("tint"); if (service.id === "svc-detail")
    return x.includes("detail"); if (service.id === "svc-ceramic")
    return x.includes("coating"); if (service.id === "svc-ppf")
    return x.includes("film"); if (service.id === "svc-correction")
    return x.includes("correction"); return x.includes("restoration"); }); return sum + serviceLines.reduce((a, l) => a + (invoice.total ? net * (l.amount / invoice.total) : 0), 0); }, 0); return { service, amount }; }).filter(x => x.amount > 0).sort((a, b) => b.amount - a.amount);
const customerName = (s: DemoState, id: string) => s.customers.find(x => x.id === id)?.name || "Archived customer";
const vehicleName = (s: DemoState, id: string) => { const v = s.vehicles.find(x => x.id === id); return v ? `${v.year} ${v.make} ${v.model} · ${v.color}` : "Archived vehicle"; };
const serviceName = (s: DemoState, id: string) => s.services.find(x => x.id === id)?.name || id;
const uid = (prefix: string, list: {
    id: string;
}[]) => `${prefix}-${String(list.length + 1).padStart(4, "0")}`;
const JOB_STAGES = ["Appointment Scheduled", "Vehicle Checked In", "Work In Progress", "Quality Check", "Ready for Pickup", "Completed"] as const;
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const SESSION_PHOTO_BUDGET = 3600000;
const acceptedPhoto = (file: File) => ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"].includes(file.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name);
const photoDataSize = (photos: {
    data: string;
}[]) => photos.reduce((sum, p) => sum + p.data.length, 0);
const canvasBlob = (canvas: HTMLCanvasElement, quality: number) => new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("This browser could not compress that image.")), "image/jpeg", quality));
async function optimizePhoto(file: File, category: SessionPhoto["category"] = "Before service"): Promise<SessionPhoto> {
    if (!acceptedPhoto(file))
        throw new Error("Use JPEG, PNG, WebP, or a browser-decodable HEIC/HEIF image.");
    if (file.size > MAX_UPLOAD_BYTES)
        throw new Error("That original is over 15 MB. Choose a smaller photo.");
    let bitmap: ImageBitmap;
    try {
        bitmap = await createImageBitmap(file);
    }
    catch {
        throw new Error(/\.(heic|heif)$/i.test(file.name) || /heic|heif/.test(file.type) ? "This browser cannot read that HEIC/HEIF photo. Export it as JPEG, PNG, or WebP and try again." : "That image could not be decoded. Try a different JPEG, PNG, or WebP file.");
    }
    const maxEdge = 1800;
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    let blob = await canvasBlob(canvas, .82);
    if (blob.size > 900000) {
        const smaller = document.createElement("canvas");
        const ratio = Math.min(1, 1400 / Math.max(canvas.width, canvas.height));
        smaller.width = Math.round(canvas.width * ratio);
        smaller.height = Math.round(canvas.height * ratio);
        smaller.getContext("2d")!.drawImage(canvas, 0, 0, smaller.width, smaller.height);
        blob = await canvasBlob(smaller, .72);
    }
    const data = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error("The optimized preview could not be stored.")); reader.readAsDataURL(blob); });
    return { id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: file.name.replace(/\.(heic|heif)$/i, ".jpg"), data, caption: "", category, originalBytes: file.size, optimizedBytes: blob.size };
}
const statusChangeAllowed = (job: Job, next: string) => { const current = JOB_STAGES.indexOf(job.status as typeof JOB_STAGES[number]); const target = JOB_STAGES.indexOf(next as typeof JOB_STAGES[number]); if (target < 0 || current < 0)
    return false; if (target === current + 1) {
    if (next === "Quality Check" && job.checklist.slice(0, -1).some(item => !item.done))
        return false;
    if (next === "Ready for Pickup" && job.checklist.some(item => !item.done))
        return false;
    return true;
} return false; };
const appointmentConflict = (appointments: Appointment[], candidate: {
    id?: string;
    technicianId: string;
    start: string;
    duration: number;
}) => appointments.find(a => a.id !== candidate.id && a.technicianId === candidate.technicianId && a.status !== "Cancelled" && new Date(a.start).getTime() < new Date(candidate.start).getTime() + candidate.duration * 60000 && new Date(a.start).getTime() + a.duration * 60000 > new Date(candidate.start).getTime());
const adminTabs = ["Today", "Requests", "Quotes", "Schedule", "Jobs", "Customers & Vehicles", "Services & Packages", "Gallery", "Invoices & Payments", "Finances", "Website Content", "Team & Access", "Activity & Audit", "Demo Settings"];
const areaForTab: Record<string, string> = { Schedule: "Scheduling", "Customers & Vehicles": "Customers", "Invoices & Payments": "Invoices", "Activity & Audit": "Audit History", "Demo Settings": "Settings" };
const templates: Record<string, string> = { "Estimate follow-up": "We’re ready to review your fictional estimate request and any sample photos.", "Quote ready": "Your APEX demo quote is ready to review.", "Quote reminder": "A reminder that your fictional quote is available before it expires.", "Appointment confirmation": "Your fictional APEX appointment is confirmed.", "Appointment reschedule": "Your fictional appointment time has been updated.", "Job status update": "Your vehicle’s demonstration job status has been updated.", "Job completed": "Your fictional service is complete and ready for the next step.", "Invoice ready": "Your simulated invoice is ready to review.", "Payment reminder": "A reminder that this fictional invoice has an outstanding demo balance." };
export default function SiteAppV2() {
    const [path, setPath] = useState("/");
    const [state, setState] = useState<DemoState>(initialState);
    const [ready, setReady] = useState(false);
    const [menu, setMenu] = useState(false);
    const [toast, setToast] = useState("");
    useEffect(() => { setPath(location.pathname); const saved = sessionStorage.getItem("apex-demo-state-v4"); if (saved)
        try {
            setState(JSON.parse(saved));
        }
        catch { } setReady(true); const pop = () => setPath(location.pathname); addEventListener("popstate", pop); return () => removeEventListener("popstate", pop); }, []);
    useEffect(() => { if (ready)
        try {
            sessionStorage.setItem("apex-demo-state-v4", JSON.stringify(state));
        }
        catch {
            setToast("This browser’s temporary storage is full. Remove a photo before saving more.");
        } }, [state, ready]);
    useEffect(() => { if (!toast)
        return; const t = setTimeout(() => setToast(""), 3200); return () => clearTimeout(t); }, [toast]);
    const nav = (href: string) => { history.pushState({}, "", href); setPath(new URL(href, location.origin).pathname); setMenu(false); scrollTo({ top: 0, behavior: "smooth" }); };
    const mutate = (fn: (draft: DemoState) => void, message?: string) => setState(prev => { const next = structuredClone(prev); fn(next); if (message)
        setToast(message); return next; });
    const reset = () => { sessionStorage.removeItem("apex-demo-state-v3"); sessionStorage.removeItem("apex-demo-state-v4"); setState(structuredClone(initialState)); setToast("Demo restored to its original fictional records."); };
    const route = path === "/" ? <Home state={state} nav={nav}/> : path === "/services" ? <ServicesPage state={state} nav={nav}/> : path.startsWith("/services/") ? <ServicePage state={state} slug={path.split("/")[2]} nav={nav}/> : path === "/packages" ? <PackagesPage state={state} nav={nav}/> : path === "/estimate" ? <EstimatePageV3 state={state} mutate={mutate} nav={nav}/> : path === "/gallery" ? <GalleryPageV4 state={state} nav={nav}/> : path === "/about" ? <AboutPage state={state} nav={nav}/> : path === "/contact" ? <ContactPage state={state} nav={nav}/> : path === "/track" ? <TrackPage state={state} nav={nav}/> : path.startsWith("/quote") ? <QuotePage state={state} mutate={mutate} nav={nav}/> : path.startsWith("/invoice") ? <InvoicePage state={state} mutate={mutate}/> : path.startsWith("/admin") ? <Admin state={state} mutate={mutate} nav={nav} reset={reset}/> : <NotFound nav={nav}/>;
    return <div className={path.startsWith("/admin") ? "app admin-app" : "app"}><DemoBar /><Header nav={nav} menu={menu} setMenu={setMenu}/>{route}{!path.startsWith("/admin") && <Footer state={state} nav={nav}/>}<div className={toast ? "toast show" : "toast"} role="status">{toast}</div></div>;
}
function A({ href, nav, children, className = "", title }: {
    href: string;
    nav: (s: string) => void;
    children: React.ReactNode;
    className?: string;
    title?: string;
}) { return <a className={className} title={title} href={href} onClick={e => { e.preventDefault(); nav(href); }}>{children}</a>; }
function Mark() { return <span className="mark"><i>A</i><b>APEX</b><em>AUTO LAB</em></span>; }
function DemoBar() { return <div className="demo-bar"><span>HANDS IN THE SMOKE · INTERACTIVE DEMONSTRATION</span><span>All people, vehicles, prices, messages, and transactions are fictional.</span></div>; }
function Header({ nav, menu, setMenu }: {
    nav: (s: string) => void;
    menu: boolean;
    setMenu: (b: boolean) => void;
}) { return <header className="site-header"><A href="/" nav={nav} className="brand"><Mark /></A><nav className={menu ? "nav open" : "nav"}><A href="/services" nav={nav}>Services</A><A href="/packages" nav={nav}>Packages</A><A href="/gallery" nav={nav}>Work</A><A href="/about" nav={nav}>About</A><A href="/track" nav={nav}>Track Job</A><A href="/admin" nav={nav}>Owner Demo</A></nav><div className="header-actions"><A href="/estimate" nav={nav} className="btn small">Build estimate</A><button className="menu" aria-label="Toggle menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? "×" : "☰"}</button></div></header>; }
function PageHero({ kicker, title, body }: {
    kicker: string;
    title: string;
    body: string;
}) { return <section className="page-hero"><div className="wrap"><p className="kicker blue">{kicker}</p><h1>{title}</h1><p>{body}</p></div></section>; }
function Home({ state, nav }: {
    state: DemoState;
    nav: (s: string) => void;
}) {
    const shown = state.services.filter(s => s.published);
    const [active, setActive] = useState(0);
    const s = shown[active] || shown[0];
    const publishedGallery = state.gallery.filter(g => g.published && !g.archived).sort((a, b) => a.position - b.position);
    const featuredGallery = [...publishedGallery.filter(g => g.featured), ...publishedGallery.filter(g => !g.featured)].slice(0, 2);
    return <main className="apex-editorial apex-home"><section className="hero"><picture className="studio-hero-image"><source media="(max-width: 680px)" srcSet={state.cms.heroImage === "/apex-hero.png" ? "/apex-night-mobile-v17.webp" : state.cms.heroImage}/><img src={state.cms.heroImage} alt="Fictional premium vehicle in the APEX studio" style={{ objectPosition: `50% ${state.cms.crop}%` }}/></picture><div className="hero-shade"/><div className="hero-copy"><p className="eyebrow">APEX AUTO LAB · PREMIUM VEHICLE CARE</p><h1>{state.cms.heroTitle.split(". ").map((x, i) => <span key={i}>{x}{i === 0 ? "." : ""}</span>)}</h1><p>{state.cms.heroBody}</p><div className="actions"><A href="/estimate" nav={nav} className="btn">Build your estimate</A><A href="/services" nav={nav} className="btn ghost">Explore services</A></div></div><div className="hero-index"><span>PRECISION / PROTECTION / CRAFT</span><span>FICTIONAL HITS DEMONSTRATION</span></div></section>
 <section className="wrap intro"><p className="kicker blue">THE APEX STANDARD</p><h2>The finish is only the beginning.</h2><p>A crisp reflection matters. So does the way the glass meets its edge and the way a seat feels after a careful clean. We plan the work around those details, whether you arrive in a daily driver or a weekend coupe.</p><div className="statline"><span><b>01</b>Condition-led</span><span><b>02</b>Itemized</span><span><b>03</b>Documented</span></div></section>
 <section className="selector section dark"><div className="wrap"><div className="section-head"><div><p className="kicker blue">SERVICES / {String(active + 1).padStart(2, "0")}</p><h2>What would you like to refine?</h2></div><div className="selector-controls"><button onClick={() => setActive((active + shown.length - 1) % shown.length)} aria-label="Previous service">←</button><button onClick={() => setActive((active + 1) % shown.length)} aria-label="Next service">→</button></div></div><div className="selector-grid"><div className="selector-list">{shown.map((x, i) => <button key={x.id} className={i === active ? "active" : ""} onClick={() => setActive(i)}><span>0{i + 1}</span>{x.name}</button>)}</div><div className="selector-image"><img src={s.image} alt={`${s.name} illustrative result`}/><span>{s.price}</span></div><div className="selector-copy"><h3>{s.name}</h3><p>{s.short}</p><ul>{s.benefits.map(b => <li key={b}>{b}</li>)}</ul><A href={`/services/${s.slug}`} nav={nav} className="text-link">View service details</A></div></div></div></section>
 <section className="section work"><div className="wrap"><div className="section-head"><div><p className="kicker">ILLUSTRATIVE DEMO RESULTS</p><h2>Small details. Visible differences.</h2></div><A href="/gallery" nav={nav} className="text-link">View all work</A></div><div className="work-grid">{featuredGallery.map((g, i) => <figure className={i === 0 ? "wide" : ""} key={g.id}><img src={g.afterImage || g.image} alt={`${g.title} fictional completed result`}/><figcaption><b>{g.title}</b><span>{g.description}</span></figcaption></figure>)}</div></div></section>
 <section className="section process"><div className="wrap"><p className="kicker blue">HOW IT WORKS</p><h2>From first look to final inspection.</h2><div className="steps">{[["01", "Tell us about the vehicle"], ["02", "Review the itemized quote"], ["03", "Confirm the appointment"], ["04", "Follow work to completion"]].map(x => <div key={x[0]}><b>{x[0]}</b><p>{x[1]}</p></div>)}</div><A href="/estimate" nav={nav} className="btn">Start your estimate</A></div></section><section className="section apex-voices"><div className="wrap"><div className="section-head"><div><p className="kicker blue">FICTIONAL CUSTOMER VOICES</p><h2>The details they came for.</h2></div><p>Invented testimonials for this showcase. These are not real reviews or verified customer experiences.</p></div><div className="testimonial-grid">{testimonials.map(voice => <figure key={voice.name}><span className="voice-label">FICTIONAL TESTIMONIAL</span><blockquote>{voice.quote}</blockquote><figcaption><b>{voice.name}</b><span>{voice.vehicle}</span></figcaption></figure>)}</div></div></section><section className="final-cta"><h2>Bring a goal. We’ll shape the service plan.</h2><A href="/estimate" nav={nav} className="btn light">Build your estimate</A></section></main>;
}
function ServicesPage({ state, nav }: {
    state: DemoState;
    nav: (s: string) => void;
}) { return <main className="apex-editorial "><PageHero kicker="SERVICES" title="A purpose for every pass." body="Cool the cabin, recover a tired finish, or protect the panels that take the hits. Start with the part of your vehicle you want to care for."/><section className="section"><div className="wrap service-grid">{state.services.filter(s => s.published).map((s, i) => <article className="service-card clickable" key={s.id}><A href={`/services/${s.slug}`} nav={nav} className="card-hit"><div><span>0{i + 1}</span><small>{s.price}</small></div><img src={s.image} alt={`${s.name} illustrative result`}/><h2>{s.name}</h2><p>{s.short}</p><span className="text-link">Explore service</span></A><div className="card-actions"><A href={`/packages?service=${s.id}`} nav={nav}>Compare packages</A><A href={`/estimate?service=${s.id}`} nav={nav}>Build my estimate</A></div></article>)}</div></section></main>; }
function ServicePage({ state, slug, nav }: {
    state: DemoState;
    slug: string;
    nav: (s: string) => void;
}) { const s = state.services.find(x => x.slug === slug && x.published); if (!s)
    return <NotFound nav={nav}/>; const related = state.gallery.filter(g => g.published && !g.archived && (g.service === s.name || (s.id === "svc-detail" && g.service.includes("Detailing")))).slice(0, 2); return <main className="apex-editorial "><section className="service-hero"><img src={s.image} alt={`${s.name} fictional demonstration`}/><div className="service-hero-copy"><p className="kicker blue">SERVICE / {s.price.toUpperCase()}</p><h1>{s.name}</h1><p>{s.overview}</p><div className="actions"><A href={`/estimate?service=${s.id}`} nav={nav} className="btn">Build an estimate</A><A href={`/packages?service=${s.id}`} nav={nav} className="btn ghost">Compare packages</A></div></div></section><section className="section"><div className="wrap detail-grid"><div><p className="kicker">WHY IT MATTERS</p><h2>Protection with a purpose.</h2></div><div className="benefits">{s.benefits.map((b, i) => <div key={b}><b>0{i + 1}</b><h3>{b}</h3><p>{serviceEditorial[s.id]?.benefitDetails[i] || s.overview}</p></div>)}</div></div></section><section className="section soft"><div className="wrap"><div className="section-head"><div><p className="kicker">AVAILABLE PACKAGES</p><h2>Choose a starting point.</h2></div><p>Illustrative pricing only. Final scope follows inspection.</p></div><div className="package-grid">{s.packages.map(p => <article key={p.id}><span>{p.price}</span><h3>{p.name}</h3><ul>{p.features.map(f => <li key={f}>✓ {f}</li>)}</ul><A href={`/estimate?service=${s.id}&package=${p.id}`} nav={nav} className="btn secondary">Select in builder</A></article>)}</div></div></section><section className="section"><div className="wrap"><div className="section-head"><div><p className="kicker blue">ILLUSTRATIVE DEMO RESULTS</p><h2>Related finish studies.</h2></div><A href={`/gallery?service=${encodeURIComponent(s.name)}`} nav={nav} className="text-link">Open gallery</A></div><div className="gallery-grid">{related.map(g => <article key={g.id}><img src={g.image} alt={`${g.title} before and after`}/><small>{g.service}</small><h2>{g.title}</h2><p>{g.description}</p></article>)}</div></div></section><FAQ serviceId={s.id}/><section className="inline-cta"><h2>Have a specific finish in mind?</h2><A href={`/estimate?service=${s.id}`} nav={nav} className="btn light">Request an estimate</A></section></main>; }
function FAQ({ serviceId }: { serviceId: string }) { const questions = serviceEditorial[serviceId]?.faqs || [["Where should I start?", "Describe the finish you want and share sample photos. The studio can review the scope before preparing a quote."]]; return <section className="section"><div className="wrap faq"><div><p className="kicker blue">COMMON QUESTIONS</p><h2>Before the keys change hands.</h2></div><div>{questions.map((x, i) => <details key={x[0]} open={i === 0}><summary>{x[0]}<span>+</span></summary><p>{x[1]}</p></details>)}</div></div></section>; }
function PackagesPage({ state, nav }: {
    state: DemoState;
    nav: (s: string) => void;
}) { const initial = typeof location !== "undefined" ? new URLSearchParams(location.search).get("service") : null; const [service, setService] = useState(initial && state.services.some(s => s.id === initial) ? initial : state.services[0].id); const [pkg, setPkg] = useState(0); const [vehicle, setVehicle] = useState("Coupe / Sedan"); const [adds, setAdds] = useState<string[]>([]); const s = state.services.find(x => x.id === service)!; const toggle = (x: string) => setAdds(a => a.includes(x) ? a.filter(y => y !== x) : [...a, x]); return <main className="apex-editorial "><PageHero kicker="PACKAGE BUILDER" title="Choose the depth of the work." body="Compare coverage and preparation, then choose a starting plan. From prices and ranges are illustrative; inspection-led work stays unpriced until its scope is reviewed."/><section className="section"><div className="wrap builder"><aside><label>1. Service<select value={service} onChange={e => { setService(e.target.value); setPkg(0); }}>{state.services.filter(x => x.published).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label><label>2. Vehicle type<select value={vehicle} onChange={e => setVehicle(e.target.value)}><option>Coupe / Sedan</option><option>SUV / Crossover</option><option>Truck</option><option>Specialty Vehicle</option></select></label><fieldset><legend>3. Optional services</legend>{["Glass coating", "Wheel protection", "Pet hair treatment", "Pickup & return"].map(a => <label className="check" key={a}><input type="checkbox" checked={adds.includes(a)} onChange={() => toggle(a)}/>{a}</label>)}</fieldset></aside><div><p className="kicker blue">COMPARE PACKAGES</p><div className="compare">{s.packages.map((p, i) => <article key={p.id} className={pkg === i ? "selected" : ""} onClick={() => setPkg(i)}><input aria-label={`Select ${p.name}`} type="radio" checked={pkg === i} onChange={() => setPkg(i)}/><h2>{p.name}</h2><strong>{p.price}</strong><small>{vehicle}</small><ul>{p.features.map(f => <li key={f}>✓ {f}</li>)}</ul><button className="btn secondary" onClick={() => setPkg(i)}>Select package</button></article>)}</div><div className="builder-summary"><div><span>Your starting plan</span><b>{s.name} · {s.packages[pkg].name}</b><small>{adds.length ? `${adds.length} add-ons selected` : s.priceMode === "Quote required" ? "Inspection required before final pricing" : "No add-ons selected"}</small></div><A href={`/estimate?service=${s.id}&package=${s.packages[pkg].id}&addons=${encodeURIComponent(adds.join(","))}`} nav={nav} className="btn">Continue to estimate</A></div></div></div></section></main>; }
function EstimatePage({ state, mutate, nav }: {
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    nav: (s: string) => void;
}) {
    const params = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams();
    const pre = params.get("service");
    const [step, setStep] = useState(1);
    const [done, setDone] = useState("");
    const [error, setError] = useState("");
    const [form, setForm] = useState({ type: "Coupe / Sedan", year: "2023", make: "", model: "", color: "", condition: "Good", services: pre ? [pre] : [] as string[], packages: {} as Record<string, string>, addons: (params.get("addons") || "").split(",").filter(Boolean), date: "2026-10-14", time: "Morning", flexible: true, location: "Drop-off", name: "", email: "", phone: "", notes: "", photos: [] as {
            name: string;
            data: string;
        }[] });
    const set = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));
    const toggle = (k: "services" | "addons", v: string) => setForm(f => ({ ...f, [k]: f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v] }));
    const upload = async (e: ChangeEvent<HTMLInputElement>) => { setError(""); const fs = Array.from(e.target.files || []); const bad = fs.find(f => !["image/jpeg", "image/png", "image/webp"].includes(f.type) || f.size > 2000000); if (bad) {
        setError("Use JPEG, PNG, or WebP images up to 2 MB each.");
        return;
    } const items = await Promise.all(fs.map(f => new Promise<{
        name: string;
        data: string;
    }>(resolve => { const r = new FileReader(); r.onload = () => resolve({ name: f.name, data: String(r.result) }); r.readAsDataURL(f); }))); set("photos", items); };
    const submit = () => { const rid = `APEX-R-${3000 + state.requests.length}`; const cid = `cus-demo-${state.customers.length + 1}`; const vid = `veh-demo-${state.vehicles.length + 1}`; mutate(s => { s.customers.push({ id: cid, name: form.name || "Taylor Morgan", email: form.email || "taylor@example.test", phone: form.phone || "(555) 014-2048", notes: "Created from the interactive estimate builder." }); s.vehicles.push({ id: vid, customerId: cid, year: form.year, make: form.make || "Aster", model: form.model || "Touring", color: form.color || "Not specified", details: `${form.type} · ${form.condition} condition` }); s.requests.unshift({ id: rid, customerId: cid, vehicleId: vid, serviceIds: form.services, status: "Request received", preferred: `${form.date} · ${form.time}${form.flexible ? " · Flexible" : ""} · ${form.location}`, photos: form.photos.map(p => p.data), notes: form.notes, created: now() }); s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Demo visitor", workspace: "Requests", action: "Created estimate request", record: rid, after: "Request received" }); }, "Estimate request added to the Owner Command Center."); setDone(rid); setStep(7); };
    const valid = step !== 1 || Boolean(form.year && form.make && form.model);
    return <main><PageHero kicker="SIGNATURE ESTIMATE EXPERIENCE" title="Build your service plan." body="Seven clear steps. No commitment, no real messages, and no final condition-based price before inspection."/><section className="section estimate"><div className="wrap"><div className="progress" aria-label={`Step ${step} of 7`}>{["Vehicle", "Services", "Photos", "Timing", "Contact", "Review", "Done"].map((label, i) => <button key={label} className={i + 1 === step ? "active" : i + 1 < step ? "done" : ""} onClick={() => i + 1 < step && setStep(i + 1)}><span>{i + 1}</span><small>{label}</small></button>)}</div><div className="estimate-card">
 {step === 1 && <><StepTitle n="01" title="Tell us about the vehicle" body="No VIN or registration information is needed."/><div className="form-grid"><label>Vehicle type<select value={form.type} onChange={e => set("type", e.target.value)}><option>Coupe / Sedan</option><option>SUV / Crossover</option><option>Truck</option><option>Specialty Vehicle</option></select></label><label>Year<input value={form.year} onChange={e => set("year", e.target.value)} inputMode="numeric"/></label><label>Make<input value={form.make} onChange={e => set("make", e.target.value)} placeholder="Fictional make"/></label><label>Model<input value={form.model} onChange={e => set("model", e.target.value)} placeholder="Fictional model"/></label><label>Color (optional)<input value={form.color} onChange={e => set("color", e.target.value)}/></label><label>Condition<select value={form.condition} onChange={e => set("condition", e.target.value)}><option>Excellent</option><option>Good</option><option>Needs attention</option><option>Not sure</option></select></label></div></>}
 {step === 2 && <><StepTitle n="02" title="Select services" body="Choose one or combine several."/><div className="choice-grid">{state.services.filter(s => s.published).map(s => <label className={form.services.includes(s.id) ? "choice selected" : "choice"} key={s.id}><input type="checkbox" checked={form.services.includes(s.id)} onChange={() => toggle("services", s.id)}/><span>{s.name}<small>{s.price}</small></span></label>)}</div>{form.services.map(id => { const s = state.services.find(x => x.id === id)!; return <label key={id}>{s.name} package<select value={form.packages[id] || ""} onChange={e => setForm(f => ({ ...f, packages: { ...f.packages, [id]: e.target.value } }))}><option value="">Let the studio recommend</option>{s.packages.map(p => <option key={p.id} value={p.id}>{p.name} · {p.price}</option>)}</select></label>; })}<h3 className="subhead">Compatible add-ons</h3><div className="chips">{["Glass coating", "Wheel protection", "Pet hair treatment", "Pickup & return"].map(a => <button type="button" className={form.addons.includes(a) ? "active" : ""} key={a} onClick={() => toggle("addons", a)}>+ {a}</button>)}</div></>}
 {step === 3 && <><StepTitle n="03" title="Add photos and details" body="Images stay in this browser session and are never sent elsewhere."/><label className="uploader"><input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={upload}/><b>Choose vehicle photos</b><span>JPEG, PNG, or WebP · 2 MB each</span></label>{error && <p className="error">{error}</p>}<button className="sample-link" onClick={() => set("photos", [{ name: "sample-front-quarter.jpg", data: "/apex-hero.png" }, { name: "sample-paint-closeup.jpg", data: "/apex-coating.png" }])}>Use sample vehicle photos</button><div className="upload-previews">{form.photos.map(p => <figure key={p.name}><img src={p.data} alt="Selected vehicle preview"/><figcaption>{p.name}</figcaption></figure>)}</div><label>Anything we should know?<textarea rows={4} value={form.notes} onChange={e => set("notes", e.target.value)} placeholder="Swirls on hood, stain on passenger seat…"/></label></>}
 {step === 4 && <><StepTitle n="04" title="Preferred appointment" body="This is a request, not a confirmed booking."/><div className="form-grid"><label>Preferred date<input type="date" value={form.date} onChange={e => set("date", e.target.value)}/></label><label>Time window<select value={form.time} onChange={e => set("time", e.target.value)}><option>Morning</option><option>Midday</option><option>Afternoon</option></select></label><label>Service preference<select value={form.location} onChange={e => set("location", e.target.value)}><option>Drop-off</option><option>Mobile service where available</option><option>Not sure</option></select></label><label className="check"><input type="checkbox" checked={form.flexible} onChange={e => set("flexible", e.target.checked)}/>My availability is flexible</label></div></>}
 {step === 5 && <><StepTitle n="05" title="Sample customer details" body="Please use fictional information for this demonstration."/><button className="sample-link" onClick={() => setForm(f => ({ ...f, name: "Taylor Morgan", email: "taylor@example.test", phone: "(555) 014-2048" }))}>Fill sample details</button><div className="form-grid"><label>Name<input value={form.name} onChange={e => set("name", e.target.value)}/></label><label>Email<input type="email" value={form.email} onChange={e => set("email", e.target.value)}/></label><label>Phone<input value={form.phone} onChange={e => set("phone", e.target.value)}/></label></div></>}
 {step === 6 && <><StepTitle n="06" title="Review the request" body="Nothing is scheduled or charged by submitting."/><div className="review-grid"><Review label="Vehicle" value={`${form.year} ${form.make || "Aster"} ${form.model || "Touring"} · ${form.type}`}/><Review label="Services" value={form.services.map(id => serviceName(state, id)).join(", ") || "Studio recommendation requested"}/><Review label="Add-ons" value={form.addons.join(", ") || "None"}/><Review label="Photos" value={`${form.photos.length} selected`}/><Review label="Preference" value={`${form.date} · ${form.time} · ${form.location}`}/><Review label="Customer" value={form.name || "Taylor Morgan"}/></div><p className="notice">Illustrative pricing is not final. Quote-required work remains unpriced until a fictional inspection.</p></>}
 {step === 7 && <div className="success"><span>✓</span><p className="kicker blue">REQUEST RECEIVED</p><h2>Your demo request is connected.</h2><p>Reference <b>{done}</b> now appears in the Owner Command Center.</p><div className="actions"><A href={`/admin?workspace=Requests&record=${done}`} nav={nav} className="btn">Open in Admin</A><A href={`/track?ref=${done}`} nav={nav} className="btn secondary">Follow request</A></div></div>}
 {step < 7 && <div className="estimate-nav">{step > 1 ? <button className="btn secondary" onClick={() => setStep(step - 1)}>Back</button> : <span />}<button className="btn" disabled={!valid} onClick={() => step === 6 ? submit() : (setStep(step + 1),apexTourAction("estimate-step"))}>{step === 6 ? "Submit demo request" : "Continue"}</button></div>}</div></div></section></main>;
}
function StepTitle({ n, title, body }: {
    n: string;
    title: string;
    body: string;
}) { return <div className="step-title"><span>{n}</span><div><h2>{title}</h2><p>{body}</p></div></div>; }
function Review({ label, value }: {
    label: string;
    value: string;
}) { return <div><small>{label}</small><b>{value}</b></div>; }
function EstimatePageV3({ state, mutate, nav }: {
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    nav: (s: string) => void;
}) {
    const params = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams();
    const pre = params.get("service");
    const [step, setStep] = useState(1);
    const [done, setDone] = useState("");
    const [error, setError] = useState("");
    const [progress, setProgress] = useState("");
    const [form, setForm] = useState({ type: "Coupe / Sedan", year: "2023", make: "", model: "", color: "", condition: "Good", services: pre ? [pre] : [] as string[], packages: {} as Record<string, string>, addons: (params.get("addons") || "").split(",").filter(Boolean), date: "2026-10-14", time: "Morning", flexible: true, location: "Drop-off", name: "", email: "", phone: "", notes: "", photos: [] as SessionPhoto[] });
    const set = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));
    const toggle = (k: "services" | "addons", v: string) => setForm(f => ({ ...f, [k]: f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v] }));
    const addFiles = async (files: FileList | null, replaceId?: string) => { if (!files?.length)
        return; setError(""); const source = replaceId ? [files[0]] : Array.from(files); const created: SessionPhoto[] = []; try {
        for (let i = 0; i < source.length; i++) {
            setProgress(`Optimizing photo ${i + 1} of ${source.length}…`);
            created.push(await optimizePhoto(source[i]));
        }
        const existing = replaceId ? form.photos.filter(p => p.id !== replaceId) : form.photos;
        if (photoDataSize([...existing, ...created]) > SESSION_PHOTO_BUDGET)
            throw new Error("These optimized previews exceed this browser’s temporary storage. Remove a photo or choose fewer images.");
        set("photos", replaceId ? form.photos.map(p => p.id === replaceId ? created[0] : p) : [...form.photos, ...created]);
        setProgress("Photos optimized and stored only in this session.");
    }
    catch (e) {
        setError(e instanceof Error ? e.message : "The photo could not be processed.");
        setProgress("");
    } };
    const samples = () => { const chosen = state.gallery.filter(g => form.services.some(id => { const s = state.services.find(x => x.id === id); return s && (g.service === s.name || (s.id === "svc-detail" && g.service.includes("Detailing"))); })).slice(0, 2); const fallback = state.gallery.slice(0, 2); set("photos", (chosen.length ? chosen : fallback).map((g, i) => ({ id: `sample-${g.id}`, name: `sample-${i + 1}.jpg`, data: g.beforeImage, caption: `Fictional ${g.vehicleType} sample`, category: "Before service" as const }))); setError(""); setProgress("Sample vehicle photos added."); };
    const sampleAll = () => { const serviceId = pre || state.services.find(s=>s.published)?.id || ""; const gallery = state.gallery.slice(0,2); setForm(f=>({...f,year:"2023",make:"Aster",model:"Touring",color:"Graphite",condition:"Good",services:serviceId?[serviceId]:[],date:"2026-10-14",time:"Morning",flexible:true,location:"Drop-off",name:"Taylor Morgan",email:"taylor@example.test",phone:"(555) 014-2048",notes:"Fictional showroom estimate request.",photos:gallery.map((g,i)=>({id:`sample-${g.id}`,name:`sample-${i+1}.jpg`,data:g.beforeImage||g.image,caption:`Fictional ${g.vehicleType} sample`,category:"Before service" as const}))}));setProgress("Fictional sample information added. You can review every step before submitting.");apexTourAction("sample-used"); };
    const submit = () => { const rid = `APEX-R-${3000 + state.requests.length}`; const cid = `cus-demo-${state.customers.length + 1}`; const vid = `veh-demo-${state.vehicles.length + 1}`; mutate(s => { s.customers.push({ id: cid, name: form.name || "Taylor Morgan", email: form.email || "taylor@example.test", phone: form.phone || "(555) 014-2048", notes: "Created from the interactive estimate builder." }); s.vehicles.push({ id: vid, customerId: cid, year: form.year, make: form.make || "Aster", model: form.model || "Touring", color: form.color || "Not specified", details: `${form.type} · ${form.condition} condition` }); s.requests.unshift({ id: rid, customerId: cid, vehicleId: vid, serviceIds: form.services, status: "Request received", preferred: `${form.date} · ${form.time}${form.flexible ? " · Flexible" : ""} · ${form.location}`, photos: form.photos.map(p => p.data), notes: form.notes, created: now() }); s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Demo visitor", workspace: "Requests", action: "Created estimate request", record: rid, after: "Request received" }); }, "Estimate request added to the Owner Command Center."); setDone(rid); setStep(7); apexTourAction("estimate-submitted",{recordId:rid}); };
    const valid = step !== 1 || Boolean(form.year && form.make && form.model);
    return <main className="apex-estimate"><PageHero kicker="SIGNATURE ESTIMATE EXPERIENCE" title="Start with the finish you want." body="Tell us about the vehicle, choose the care it needs, and share a few details. Seven steps create a fictional request; the studio reviews condition and scope before confirming a quote."/><section className="section estimate"><div className="wrap"><div className="progress" aria-label={`Step ${step} of 7`}>{["Vehicle", "Services", "Photos", "Timing", "Contact", "Review", "Done"].map((label, i) => <button key={label} className={i + 1 === step ? "active" : i + 1 < step ? "done" : ""} onClick={() => i + 1 < step && setStep(i + 1)}><span>{i + 1}</span><small>{label}</small></button>)}</div><div className="estimate-card">
 {step === 1 && <><StepTitle n="01" title="Tell us about the vehicle" body="No VIN or registration information is needed."/><button type="button" className="sample-link" onClick={sampleAll}>Use Sample Information</button>{progress&&<p className="form-status" role="status">{progress}</p>}<div className="form-grid"><label>Vehicle type<select value={form.type} onChange={e => set("type", e.target.value)}><option>Coupe / Sedan</option><option>SUV / Crossover</option><option>Truck</option><option>Specialty Vehicle</option></select></label><label>Year<input value={form.year} onChange={e => set("year", e.target.value)} inputMode="numeric"/></label><label>Make<input value={form.make} onChange={e => set("make", e.target.value)} placeholder="Fictional make"/></label><label>Model<input value={form.model} onChange={e => set("model", e.target.value)} placeholder="Fictional model"/></label><label>Color (optional)<input value={form.color} onChange={e => set("color", e.target.value)}/></label><label>Condition<select value={form.condition} onChange={e => set("condition", e.target.value)}><option>Excellent</option><option>Good</option><option>Needs attention</option><option>Not sure</option></select></label></div></>}
 {step === 2 && <><StepTitle n="02" title="Select services" body="Choose one or combine several."/><div className="choice-grid">{state.services.filter(s => s.published).map(s => <label className={form.services.includes(s.id) ? "choice selected" : "choice"} key={s.id}><input type="checkbox" checked={form.services.includes(s.id)} onChange={() => toggle("services", s.id)}/><span>{s.name}<small>{s.price}</small></span></label>)}</div>{form.services.map(id => { const s = state.services.find(x => x.id === id)!; return <label key={id}>{s.name} package<select value={form.packages[id] || ""} onChange={e => setForm(f => ({ ...f, packages: { ...f.packages, [id]: e.target.value } }))}><option value="">Let the studio recommend</option>{s.packages.map(p => <option key={p.id} value={p.id}>{p.name} · {p.price}</option>)}</select></label>; })}<h3 className="subhead">Compatible add-ons</h3><div className="chips">{["Glass coating", "Wheel protection", "Pet hair treatment", "Pickup & return"].map(a => <button type="button" className={form.addons.includes(a) ? "active" : ""} key={a} onClick={() => toggle("addons", a)}>+ {a}</button>)}</div></>}
 {step === 3 && <><StepTitle n="03" title="Add photos and details" body="Choose existing phone photos or use the camera where your browser supports it. Files stay in this session."/><div className="photo-pickers"><label className="uploader"><input type="file" multiple accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif" onChange={e => addFiles(e.target.files)}/><b>Choose from photo library</b><span>JPEG, PNG, WebP, or browser-decodable HEIC/HEIF · originals up to 15 MB</span></label><label className="camera-picker"><input type="file" accept="image/*" capture="environment" onChange={e => addFiles(e.target.files)}/><b>Use camera</b><span>Available on supported phones</span></label></div>{progress && <p className="form-status" role="status">{progress}</p>}{error && <p className="error" role="alert">{error}</p>}<button className="sample-link" onClick={samples}>Use sample vehicle photos</button><div className="upload-previews">{form.photos.map(p => <figure key={p.id}><img src={p.data} alt={p.caption || "Selected vehicle preview"}/><figcaption><b>{p.name}</b>{p.originalBytes && <small>{Math.round(p.originalBytes / 1024)} KB → {Math.round((p.optimizedBytes || 0) / 1024)} KB</small>}<span><label className="replace-photo">Replace<input type="file" accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/*" onChange={e => addFiles(e.target.files, p.id)}/></label><button type="button" onClick={() => set("photos", form.photos.filter(x => x.id !== p.id))}>Remove</button></span></figcaption></figure>)}</div><label>Anything we should know?<textarea rows={4} value={form.notes} onChange={e => set("notes", e.target.value)} placeholder="Swirls on hood, stain on passenger seat…"/></label></>}
 {step === 4 && <><StepTitle n="04" title="Preferred appointment" body="This is a request, not a confirmed booking."/><div className="form-grid"><label>Preferred date<input type="date" value={form.date} onChange={e => set("date", e.target.value)}/></label><label>Time window<select value={form.time} onChange={e => set("time", e.target.value)}><option>Morning</option><option>Midday</option><option>Afternoon</option></select></label><label>Service preference<select value={form.location} onChange={e => set("location", e.target.value)}><option>Drop-off</option><option>Mobile service where available</option><option>Not sure</option></select></label><label className="check"><input type="checkbox" checked={form.flexible} onChange={e => set("flexible", e.target.checked)}/>My availability is flexible</label></div></>}
 {step === 5 && <><StepTitle n="05" title="Sample customer details" body="Please use fictional information for this demonstration."/><button className="sample-link" onClick={() => setForm(f => ({ ...f, name: "Taylor Morgan", email: "taylor@example.test", phone: "(555) 014-2048" }))}>Fill sample details</button><div className="form-grid"><label>Name<input value={form.name} onChange={e => set("name", e.target.value)}/></label><label>Email<input type="email" value={form.email} onChange={e => set("email", e.target.value)}/></label><label>Phone<input value={form.phone} onChange={e => set("phone", e.target.value)}/></label></div></>}
 {step === 6 && <><StepTitle n="06" title="Review the request" body="Nothing is scheduled or charged by submitting."/><div className="review-grid"><Review label="Vehicle" value={`${form.year} ${form.make || "Aster"} ${form.model || "Touring"} · ${form.type}`}/><Review label="Services" value={form.services.map(id => serviceName(state, id)).join(", ") || "Studio recommendation requested"}/><Review label="Add-ons" value={form.addons.join(", ") || "None"}/><Review label="Photos" value={`${form.photos.length} selected and optimized`}/><Review label="Preference" value={`${form.date} · ${form.time} · ${form.location}`}/><Review label="Customer" value={form.name || "Taylor Morgan"}/></div><p className="notice">Illustrative pricing is not final. Quote-required work remains unpriced until a fictional inspection.</p></>}
 {step === 7 && <div className="success"><span>✓</span><p className="kicker blue">REQUEST RECEIVED</p><h2>Your demo request is connected.</h2><p>Reference <b>{done}</b> now appears in the Owner Command Center.</p><div className="actions"><A href={`/admin?workspace=Requests&record=${done}`} nav={nav} className="btn">Open in Admin</A><A href={`/track?ref=${done}`} nav={nav} className="btn secondary">Follow request</A></div></div>}
 {step < 7 && <div className="estimate-nav">{step > 1 ? <button className="btn secondary" onClick={() => setStep(step - 1)}>Back</button> : <span />}<button className="btn" disabled={!valid} onClick={() => step === 6 ? submit() : setStep(step + 1)}>{step === 6 ? "Submit demo request" : "Continue"}</button></div>}</div></div></section></main>;
}
function BAStage({ project }: {
    project: GalleryProject;
}) { const [slide, setSlide] = useState(50); const stage = useRef<HTMLDivElement>(null); const dragging = useRef(false); const place = (clientX: number) => { const box = stage.current?.getBoundingClientRect(); if (box)
    setSlide(Math.max(0, Math.min(100, Math.round((clientX - box.left) / box.width * 100)))); }; return <div className="ba-wrap"><div ref={stage} className="ba-v3" onPointerDown={e => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); place(e.clientX); }} onPointerMove={e => dragging.current && place(e.clientX)} onPointerUp={() => dragging.current = false} onPointerCancel={() => dragging.current = false}><img className="ba-image" src={project.beforeImage || project.image} alt={`${project.title} before service`}/><div className="ba-after-clip" style={{ clipPath: `inset(0 ${100 - slide}% 0 0)` }}><img className="ba-image" src={project.afterImage || project.image} alt={`${project.title} after service`}/></div><div className="ba-handle" style={{ left: `${slide}%` }} aria-hidden="true"><i>↔</i></div><span className="ba-tag before">BEFORE</span><span className="ba-tag after-tag">AFTER</span></div><label className="ba-range">Reveal after image: {slide}%<input aria-label={`Reveal after image for ${project.title}`} aria-valuetext={`${slide} percent after image visible`} type="range" min="0" max="100" step="1" value={slide} onChange={e => setSlide(Number(e.target.value))}/></label><div className="ba-stops">{[0, 25, 50, 75, 100].map(n => <button key={n} aria-label={`Show ${n} percent of the after image`} aria-pressed={slide === n} onClick={() => setSlide(n)}>{n}%</button>)}</div></div>; }
function GalleryPage({ state, nav }: {
    state: DemoState;
    nav: (s: string) => void;
}) { const query = typeof location !== "undefined" ? new URLSearchParams(location.search).get("service") : null; const [filter, setFilter] = useState(query || "All"); const items = state.gallery.filter(g => g.published && !g.archived).sort((a, b) => a.position - b.position); const options = ["All", ...Array.from(new Set(items.map(x => x.service))), ...Array.from(new Set(items.map(x => x.vehicleType)))]; const shown = filter === "All" ? items : items.filter(x => x.service === filter || x.vehicleType === filter); const [active, setActive] = useState(0); useEffect(() => setActive(0), [filter]); const current = shown[active]; return <main><PageHero kicker="ILLUSTRATIVE DEMO RESULTS" title="Before. After. Under the lights." body="Every example is fictional and created to demonstrate how completed work can be documented by service."/><section className="section"><div className="wrap"><div className="filters">{options.map(f => <button className={filter === f ? "active" : ""} key={f} onClick={() => setFilter(f)}>{f}</button>)}</div>{current ? <><BAStage project={current}/><div className="gallery-feature-copy"><div><small>{current.service} · {current.vehicleType}</small><h2>{current.title}</h2><p>{current.description}</p></div><div className="gallery-controls"><button aria-label="Previous project" onClick={() => setActive((active + shown.length - 1) % shown.length)}>←</button><span>{active + 1} / {shown.length}</span><button aria-label="Next project" onClick={() => setActive((active + 1) % shown.length)}>→</button><A href={`/estimate?service=${state.services.find(s => s.name === current.service || (s.id === "svc-detail" && current.service.includes("Detailing")))?.id || ""}`} nav={nav} className="btn">Estimate this service</A></div></div><div className="gallery-grid">{shown.map((g, i) => <button key={g.id} className={i === active ? "gallery-card active" : "gallery-card"} onClick={() => setActive(i)}><img src={g.image} alt={`${g.title} fictional comparison`}/><small>{g.service}</small><h2>{g.title}</h2><p>{g.description}</p></button>)}</div></> : <div className="empty"><h2>No published examples match this filter.</h2><p>Choose another service or vehicle type.</p></div>}</div></section></main>; }
function GalleryPageV3({ state, nav }: {
    state: DemoState;
    nav: (s: string) => void;
}) { const query = typeof location !== "undefined" ? new URLSearchParams(location.search).get("service") : null; const [serviceFilter, setServiceFilter] = useState(query || "All"); const [vehicleFilter, setVehicleFilter] = useState("All"); const items = state.gallery.filter(g => g.published && !g.archived).sort((a, b) => a.position - b.position); const services = ["All", ...Array.from(new Set(items.map(x => x.service)))]; const vehicles = ["All", ...Array.from(new Set(items.map(x => x.vehicleType)))]; const shown = items.filter(x => (serviceFilter === "All" || x.service === serviceFilter) && (vehicleFilter === "All" || x.vehicleType === vehicleFilter)); const [active, setActive] = useState(0); useEffect(() => setActive(0), [serviceFilter, vehicleFilter]); const current = shown[active]; const relatedService = current && state.services.find(s => s.name === current.service || (s.id === "svc-detail" && current.service.includes("Detailing"))); return <main><PageHero kicker="ILLUSTRATIVE DEMO RESULTS" title="Before. After. Under the lights." body="Each fictional comparison uses the same vehicle, camera position, framing, and environment—only the service condition changes."/><section className="section"><div className="wrap"><div className="filter-groups"><div><b>Service</b><div className="filters compact" role="group" aria-label="Filter by service">{services.map(f => <button className={serviceFilter === f ? "active" : ""} key={f} onClick={() => setServiceFilter(f)}>{f}</button>)}</div></div><div><b>Vehicle</b><div className="filters compact" role="group" aria-label="Filter by vehicle type">{vehicles.map(f => <button className={vehicleFilter === f ? "active" : ""} key={f} onClick={() => setVehicleFilter(f)}>{f}</button>)}</div></div></div>{current ? <><BAStage project={current}/><div className="gallery-feature-copy"><div><small>{current.service} · {current.vehicleType}</small><h2>{current.title}</h2><p>{current.description}</p>{relatedService && <A href={`/services/${relatedService.slug}`} nav={nav} className="text-link">View {relatedService.name} details</A>}</div><div className="gallery-controls"><button aria-label="Previous project" onClick={() => setActive((active + shown.length - 1) % shown.length)}>←</button><span>{active + 1} / {shown.length}</span><button aria-label="Next project" onClick={() => setActive((active + 1) % shown.length)}>→</button>{relatedService && <A href={`/packages?service=${relatedService.id}`} nav={nav} className="btn">Compare packages</A>}</div></div><div className="gallery-grid">{shown.map((g, i) => <button key={g.id} className={i === active ? "gallery-card active" : "gallery-card"} onClick={() => setActive(i)}><img src={g.afterImage || g.image} alt={`${g.title} finished fictional vehicle`}/><small>{g.service} · {g.vehicleType}</small><h2>{g.title}</h2><p>{g.description}</p></button>)}</div></> : <div className="empty"><h2>No published examples match both filters.</h2><p>Choose another service or vehicle type.</p></div>}</div></section></main>; }
function GalleryPageV4({ state, nav }: {
    state: DemoState;
    nav: (s: string) => void;
}) {
    const query = typeof location !== "undefined" ? new URLSearchParams(location.search).get("service") : null;
    const [serviceFilter, setServiceFilter] = useState(query || "All");
    const [vehicleFilter, setVehicleFilter] = useState("All");
    const [active, setActive] = useState(0);
    const items = state.gallery.filter(g => g.published && !g.archived).sort((a, b) => a.position - b.position);
    const services = ["All", ...Array.from(new Set(items.map(x => x.service)))];
    const vehicles = ["All", ...Array.from(new Set(items.map(x => x.vehicleType)))];
    const availableVehicles = new Set(items.filter(x => serviceFilter === "All" || x.service === serviceFilter).map(x => x.vehicleType));
    const shown = items.filter(x => (serviceFilter === "All" || x.service === serviceFilter) && (vehicleFilter === "All" || x.vehicleType === vehicleFilter));
    const chooseService = (service: string) => {
        setServiceFilter(service);
        if (vehicleFilter !== "All" && !items.some(x => (service === "All" || x.service === service) && x.vehicleType === vehicleFilter)) setVehicleFilter("All");
        setActive(0);
    };
    const chooseVehicle = (vehicle: string) => { setVehicleFilter(vehicle); setActive(0); };
    const resetFilters = () => { setServiceFilter("All"); setVehicleFilter("All"); setActive(0); };
    const current = shown[Math.min(active, Math.max(0, shown.length - 1))];
    const relatedService = current && state.services.find(s => s.name === current.service || (s.id === "svc-detail" && current.service.includes("Detailing")));
    return <main className="apex-editorial "><PageHero kicker="ILLUSTRATIVE DEMO RESULTS" title="Look closer at the finish." body="Twelve fictional vehicles, from daily-driver cabins to carefully kept coupes. Compare each before-and-after pair to study the glass, paint, or materials being worked on."/><section className="section gallery-v4"><div className="wrap"><div className="gallery-filter-bar"><div className="filter-groups"><div><b>Service</b><div className="filters compact" role="group" aria-label="Filter by service">{services.map(f => <button className={serviceFilter === f ? "active" : ""} aria-pressed={serviceFilter === f} key={f} onClick={() => chooseService(f)}>{f === "All" ? "All services" : f}</button>)}</div></div><div><b>Vehicle</b><div className="filters compact" role="group" aria-label="Filter by vehicle type">{vehicles.map(f => { const disabled = f !== "All" && !availableVehicles.has(f); return <button className={vehicleFilter === f ? "active" : ""} aria-pressed={vehicleFilter === f} disabled={disabled} title={disabled ? `No ${serviceFilter} examples use this vehicle type` : undefined} key={f} onClick={() => chooseVehicle(f)}>{f === "All" ? "All vehicles" : f}</button>; })}</div></div></div><div className="filter-summary"><span>{shown.length} published {shown.length === 1 ? "example" : "examples"}</span><button className="reset-filters" disabled={serviceFilter === "All" && vehicleFilter === "All"} onClick={resetFilters}>Reset filters</button></div></div>{current ? <><BAStage project={current}/><div className="gallery-feature-copy"><div><small>{current.service} · {current.vehicleType}</small><h2>{current.title}</h2><p>{current.description}</p>{relatedService && <A href={`/services/${relatedService.slug}`} nav={nav} className="text-link">View {relatedService.name} details</A>}</div><div className="gallery-controls"><button aria-label="Previous project" onClick={() => setActive((active + shown.length - 1) % shown.length)}>←</button><span>{Math.min(active + 1, shown.length)} / {shown.length}</span><button aria-label="Next project" onClick={() => setActive((active + 1) % shown.length)}>→</button>{relatedService && <A href={`/packages?service=${relatedService.id}`} nav={nav} className="btn secondary">Compare packages</A>}{relatedService && <A href={`/estimate?service=${relatedService.id}`} nav={nav} className="btn">Estimate this service</A>}</div></div><div className="gallery-grid gallery-grid-v4">{shown.map((g, i) => <button key={g.id} className={i === active ? "gallery-card active" : "gallery-card"} onClick={() => setActive(i)}><img src={g.afterImage || g.image} alt={`${g.title} completed fictional ${g.vehicleType}`}/><small>{g.service} · {g.vehicleType}</small><h2>{g.title}</h2><p>{g.description}</p></button>)}</div></> : <div className="empty gallery-empty"><h2>No published examples are available for {serviceFilter === "All" ? "this selection" : serviceFilter}.</h2><p>The owner may have hidden or archived those examples. Reset the filters to browse the remaining published work.</p><button className="btn" onClick={resetFilters}>Show all published work</button></div>}</div></section></main>;
}
function AboutPage({ state, nav }: {
    state: DemoState;
    nav: (s: string) => void;
}) { return <main className="apex-editorial apex-about"><PageHero kicker="ABOUT APEX" title="For the details you live with." body={state.cms.about}/><section className="section"><div className="wrap editorial"><img src="/apex-interior.png" alt="Fictional APEX detailing studio"/><div><p className="kicker blue">OUR MISSION</p><h2>{state.cms.mission}</h2><p>In the APEX shop story, good work starts with a conversation and a close look. We ask what bothers you, how you use the vehicle, and what you want to preserve. The answer might be a cabin reset, a measured polish, or protection for the panels that see the most road.</p><A href="/estimate" nav={nav} className="btn">Build an estimate</A></div></div></section><section className="section soft"><div className="wrap shop-story">{aboutStory.map(chapter => <article key={chapter.title}><p className="kicker blue">{chapter.eyebrow}</p><h2>{chapter.title}</h2><p>{chapter.body}</p></article>)}</div></section><section className="section"><div className="wrap story-disclosure"><p className="kicker blue">A FICTIONAL SHOP. A WORKING DEMONSTRATION.</p><h2>Explore the craft. Follow the connections.</h2><p>APEX AUTO LAB is a Hands in the Smoke portfolio demonstration. This shop story, its vehicles, and its customer voices are invented. The estimate, quote, and owner experiences use fictional records so you can explore how the pieces connect.</p><A href="/estimate" nav={nav} className="btn">Build an estimate</A></div></section></main>; }
function ContactPage({ state, nav }: {
    state: DemoState;
    nav: (s: string) => void;
}) { const [sent, setSent] = useState(false); return <main className="apex-editorial "><PageHero kicker="CONTACT" title="Tell us what catches your eye." body="Glare on the commute? Swirls under the garage lights? A cabin that needs a reset? Describe the goal using fictional details. No email or SMS leaves this demo."/><section className="section"><div className="wrap contact-grid"><div><h2>APEX AUTO LAB</h2><p>{state.cms.contact}</p><dl><dt>HOURS</dt><dd>{state.cms.hours}</dd><dt>DEMONSTRATION</dt><dd>No real bookings, messages, or customer records.</dd></dl><A href="/estimate" nav={nav} className="btn">Build an estimate</A></div><form onSubmit={e => { e.preventDefault(); setSent(true); }}><label>Name<input required defaultValue="Taylor Morgan"/></label><label>Email<input required type="email" defaultValue="taylor@example.test"/></label><label>What can we help with?<textarea required rows={6} defaultValue="I’d like a fictional recommendation for my vehicle."/></label><button className="btn">Send demo inquiry</button>{sent && <p className="success-note">✓ Demo inquiry recorded only on this page. No real message was sent.</p>}</form></div></section></main>; }
const stages = ["Request Received", "Quote Prepared", "Quote Approved", "Appointment Scheduled", "Vehicle Checked In", "Work In Progress", "Quality Check", "Ready for Pickup", "Completed"];
function TrackPage({ state, nav }: {
    state: DemoState;
    nav: (s: string) => void;
}) { const first = typeof location !== "undefined" ? new URLSearchParams(location.search).get("ref") || "APEX-J-2048" : "APEX-J-2048"; const [ref, setRef] = useState(first); const [query, setQuery] = useState(first); const job = state.jobs.find(j => j.id.toLowerCase() === query.toLowerCase() && !j.archived); const req = state.requests.find(r => r.id.toLowerCase() === query.toLowerCase() && !r.archived); const quote = job ? state.quotes.find(q => q.id === job.quoteId) : req ? state.quotes.find(q => q.requestId === req.id) : undefined; const appointment = job ? state.appointments.find(a => a.id === job.appointmentId) : undefined; const invoice = job ? state.invoices.find(i => i.jobId === job.id) : undefined; const current = job ? stages.findIndex(x => x.toLowerCase() === job.status.toLowerCase()) : 0; return <main><PageHero kicker="DEMO JOB TRACKING" title="Follow every handoff." body="Use APEX-J-2048 for the complete example, or enter a request reference created in this session."/><section className="section"><div className="wrap track"><form onSubmit={e => { e.preventDefault(); setQuery(ref.trim()); }}><label>Demo reference<input value={ref} onChange={e => setRef(e.target.value)}/></label><button className="btn">View record</button></form>{job ? <div className="track-card"><div className="record-head"><div><small>{job.id}</small><h2>{vehicleName(state, job.vehicleId)}</h2><p>{customerName(state, job.customerId)} · {job.serviceIds.map(x => serviceName(state, x)).join(" + ")}</p></div><span className="status blue-status">{job.status}</span></div><div className="timeline">{stages.map((x, i) => <div className={i <= current ? "active" : ""} key={x}><i>{i <= current ? "✓" : i + 1}</i><span><b>{x}</b>{i === current && <small>Current stage</small>}</span></div>)}</div><div className="record-footer"><div><small>Quote</small><b>{quote?.status || "Not available"}</b></div><div><small>Appointment</small><b>{appointment ? `${new Date(appointment.start).toLocaleString()} · ${appointment.status}` : "Not scheduled"}</b></div><div><small>Invoice</small>{invoice ? <A href={`/invoice/${invoice.id}`} nav={nav}>View {invoice.id}</A> : <b>Not available</b>}</div></div>{job.notes.length > 0 && <div className="track-note"><b>Latest studio update</b><p>{job.notes[job.notes.length - 1]}</p></div>}</div> : req ? <div className="track-card"><div className="record-head"><div><small>{req.id}</small><h2>{vehicleName(state, req.vehicleId)}</h2><p>{customerName(state, req.customerId)} · {req.serviceIds.map(x => serviceName(state, x)).join(" + ") || "Recommendation requested"}</p></div><span className="status">{req.status}</span></div><div className="timeline">{stages.map((x, i) => <div className={i === 0 ? "active" : ""} key={x}><i>{i === 0 ? "✓" : i + 1}</i><span><b>{x}</b>{i === 0 && <small>Current stage</small>}</span></div>)}</div>{quote && <div className="accepted">A quote is available. <A href={`/quote/${quote.id}`} nav={nav}>Review {quote.id}</A></div>}</div> : <div className="empty"><h2>No demo record found.</h2><p>References are matched exactly and never reveal unrelated fictional customers.</p></div>}</div></section></main>; }
function QuotePage({ state, mutate, nav }: {
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    nav: (s: string) => void;
}) { const id = typeof location !== "undefined" ? location.pathname.split("/")[2] : ""; const q = state.quotes.find(x => x.id === id) || state.quotes[0]; const total = quoteTotal(q); const setStatus = (status: "Viewed" | "Approved" | "Declined") => mutate(s => { const x = s.quotes.find(z => z.id === q.id)!; const before = x.status; if (status === "Approved" && x.status !== "Sent" && x.status !== "Viewed")
    return; x.status = status; if (!x.history.some(h => h.version === x.version))
    x.history.push({ version: x.version, status, lines: structuredClone(x.lines), discount: x.discount, taxRate: x.taxRate, total, created: now() }); s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Demo customer", workspace: "Quotes", action: `Marked quote ${status}`, record: q.id, before, after: status }); }, `Quote marked ${status.toLowerCase()}.`); useEffect(() => { if (q.status === "Sent")
    setStatus("Viewed"); }, []); return <main><PageHero kicker="CUSTOMER QUOTE REVIEW" title="A clear plan before work begins." body="This customer-facing page is simulated. No signature, email, or external message is sent."/><section className="section"><div className="wrap document"><div className="doc-head"><Mark /><div><span className="status">{q.status}</span><h2>{q.id} · Version {q.version}</h2><p>Valid through {q.expires}</p></div></div><div className="customer-block"><div><small>Prepared for</small><b>{customerName(state, q.customerId)}</b></div><div><small>Vehicle</small><b>{vehicleName(state, q.vehicleId)}</b></div><div><small>Related request</small><b>{q.requestId || "Direct quote"}</b></div></div><div className="line-items">{q.lines.map((l, i) => <div key={l.id}><span>{String(i + 1).padStart(2, "0")}</span><b>{l.label}</b><small>{l.kind} · Qty {l.qty}</small><strong>{money(l.unit * l.qty)}</strong></div>)}{q.discount > 0 && <div><span>−</span><b>Authorized discount</b><small>Applied before tax</small><strong>−{money(q.discount)}</strong></div>}<div className="total"><span>Illustrative total</span><b>{money(total)}</b></div></div><div className="terms"><b>Demonstration terms</b><p>{q.notes} Tax is a fictional example only. Accepted pricing is preserved in quote history; later changes require a new version and renewed approval.</p></div>{q.status !== "Approved" && q.status !== "Declined" ? <div className="quote-actions"><button className="btn" onClick={() => setStatus("Approved")}>Approve quote</button><button className="btn secondary" onClick={() => setStatus("Declined")}>Request changes / decline</button></div> : <div className="accepted">✓ Quote {q.status.toLowerCase()}. The shared demo record is updated. {q.status === "Approved" && <A href="/admin?workspace=Quotes" nav={nav}>Open Owner Demo</A>}</div>}<details className="version-history"><summary>Quote history ({q.history.length} saved versions)</summary>{q.history.map(h => <p key={`${q.id}-${h.version}`}><b>Version {h.version}</b> · {h.status} · {money(h.total)} · {h.created}</p>)}</details></div></section></main>; }
function InvoicePage({ state, mutate }: {
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
}) { const id = typeof location !== "undefined" ? location.pathname.split("/")[2] : ""; const inv = state.invoices.find(x => x.id === id) || state.invoices[0]; const paid = state.transactions.filter(t => t.invoiceId === inv.id).reduce((a, t) => a + (t.type === "Payment" ? t.amount : -t.amount), 0); const balance = Math.max(0, inv.total - paid); const pay = (amount: number, type: "Payment" | "Refund" = "Payment") => mutate(s => { const i = s.invoices.find(x => x.id === inv.id)!; const actual = type === "Payment" ? Math.min(amount, balance) : Math.min(amount, paid); s.transactions.unshift({ id: uid("TX", s.transactions), invoiceId: i.id, type, amount: actual, date: now(), note: `Simulated ${type.toLowerCase()}` }); const net = s.transactions.filter(t => t.invoiceId === i.id).reduce((a, t) => a + (t.type === "Payment" ? t.amount : -t.amount), 0); i.status = net <= 0 ? "Unpaid" : net >= i.total ? "Paid" : "Partially paid"; s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Payments", action: `Recorded simulated ${type.toLowerCase()}`, record: i.id, after: money(actual) }); }, `${type} recorded in the fictional ledger.`); return <main><PageHero kicker="SIMULATED INVOICE" title="The record after the work." body="Job completion and payment status remain separate. No real payment provider is connected."/><section className="section"><div className="wrap document"><div className="doc-head"><Mark /><div><span className="status">{inv.status}</span><h2>{inv.id}</h2><p>Job {inv.jobId}</p></div></div>{inv.lines.map((l, i) => <div className="invoice-line" key={l.label}><span>0{i + 1}</span><b>{l.label}</b><strong>{money(l.amount)}</strong></div>)}<div className="invoice-totals"><p><span>Invoice total</span><b>{money(inv.total)}</b></p><p><span>Net payments</span><b>−{money(paid)}</b></p><p className="balance"><span>Amount due</span><b>{money(balance)}</b></p></div>{balance > 0 ? <div className="actions"><button className="btn" onClick={() => pay(balance)}>Simulate full payment</button><button className="btn secondary" onClick={() => pay(Math.min(250, balance))}>Record $250 partial</button>{paid > 0 && <button className="text-button" onClick={() => pay(Math.min(75, paid), "Refund")}>Simulate $75 refund</button>}</div> : <div className="accepted">✓ Paid in full. Transaction history has been updated. <button className="text-button" onClick={() => pay(Math.min(75, paid), "Refund")}>Simulate $75 refund</button></div>}</div></section></main>; }
type ModalState = {
    type: "quote" | "message" | "appointment" | "customer" | "gallery" | "service" | "permissions" | "record" | "confirm";
    id?: string;
    recordType?: string;
    customerId?: string;
} | null;
function Admin({ state, mutate, nav, reset }: {
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    nav: (s: string) => void;
    reset: () => void;
}) {
    const params = () => new URLSearchParams(location.search);
    const [tab, setTab] = useState(params().get("workspace") || "Today");
    const [record, setRecord] = useState(params().get("record") || "");
    const [mobileNav, setMobileNav] = useState(false);
    const [modal, setModal] = useState<ModalState>(null);
    const [preview, setPreview] = useState("tm-owner");
    const member = state.team.find(x => x.id === preview) || state.team[0];
    const isOwner = member.role === "Owner";
    const allowed = (t: string, action = "View") => isOwner || (member.status === "Active" && member.permissions.some(p => p.area === (areaForTab[t] || t) && p.actions.includes(action)));
    const visible = adminTabs.filter(t => allowed(t));
    useEffect(() => { const pop = () => { const q = params(); setTab(q.get("workspace") || "Today"); setRecord(q.get("record") || ""); }; addEventListener("popstate", pop); return () => removeEventListener("popstate", pop); }, []);
    useEffect(() => { if (!allowed(tab))
        setTab(visible[0] || "Today"); }, [preview]);
    const select = (t: string, r = "") => { if (!allowed(t))
        return; setTab(t); setRecord(r); setMobileNav(false); history.pushState({}, "", `/admin?workspace=${encodeURIComponent(t)}${r ? `&record=${encodeURIComponent(r)}` : ""}`); scrollTo(0, 0); };
    return <main className="admin"><aside className={mobileNav ? "admin-side open" : "admin-side"}><div className="admin-brand"><Mark /><small>OWNER COMMAND CENTER</small></div><nav>{visible.map(t => <button className={tab === t ? "active" : ""} key={t} onClick={() => select(t)}><i>{String(adminTabs.indexOf(t) + 1).padStart(2, "0")}</i>{t}</button>)}</nav><A href="/" nav={nav} className="public-link">View public website</A></aside><div className="admin-main"><header className="admin-top"><button className="admin-menu" aria-label="Open workspace menu" onClick={() => setMobileNav(!mobileNav)}>☰</button><div><p className="kicker blue">{member.id === "tm-owner" ? "OWNER WORKSPACE" : "PREVIEWING ACCESS"}</p><h1>{tab}</h1></div><label className="role-preview">Preview as<select value={preview} onChange={e => setPreview(e.target.value)}>{state.team.filter(x => x.status !== "Pending").map(x => <option key={x.id} value={x.id}>{x.name} · {x.role}</option>)}</select></label><div className="admin-user"><span>{member.name.split(" ").map(x => x[0]).join("")}</span><div><b>{member.name}</b><small>{member.role} · {member.status}</small></div></div></header>{member.id !== "tm-owner" && <div className="preview-banner">Preview mode limits both navigation and actions. <button onClick={() => setPreview("tm-owner")}>Return to owner</button></div>}<AdminWorkspace tab={tab} record={record} state={state} mutate={mutate} nav={nav} select={select} setModal={setModal} allowed={allowed} reset={reset} viewer={member}/></div>{modal && <AdminModal modal={modal} close={() => setModal(null)} state={state} mutate={mutate} nav={nav} select={select} allowed={allowed} reset={reset}/>}</main>;
}
function AdminWorkspace({ tab, record, state, mutate, nav, select, setModal, allowed, viewer }: {
    tab: string;
    record: string;
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    nav: (s: string) => void;
    select: (t: string, r?: string) => void;
    setModal: (m: ModalState) => void;
    allowed: (t: string, a?: string) => boolean;
    reset: () => void;
    viewer: TeamMember;
}) {
    const [scheduleView, setScheduleView] = useState<"Day" | "Week">("Week");
    const [scheduleTech, setScheduleTech] = useState("All");
    const paidFor = (id: string) => state.transactions.filter(t => t.invoiceId === id).reduce((a, t) => a + (t.type === "Payment" ? t.amount : -t.amount), 0);
    const collected = state.transactions.reduce((a, t) => a + (t.type === "Payment" ? t.amount : -t.amount), 0);
    const refunds = state.transactions.filter(t => t.type === "Refund").reduce((a, t) => a + t.amount, 0);
    const outstanding = state.invoices.reduce((a, i) => a + Math.max(0, i.total - paidFor(i.id)), 0);
    const selectedRequest = state.requests.find(x => x.id === record);
    const selectedQuote = state.quotes.find(x => x.id === record);
    const selectedJob = state.jobs.find(x => x.id === record);
    const selectedCustomer = state.customers.find(x => x.id === record);
    const selectedGallery = state.gallery.find(x => x.id === record);
    if (tab === "Schedule")
        return <ScheduleWorkspaceV3 state={state} setModal={setModal} allowed={allowed}/>;
    if (tab === "Jobs")
        return <JobsWorkspaceV3 state={state} mutate={mutate} nav={nav} select={select} setModal={setModal} allowed={allowed} record={record} viewer={viewer}/>;
    if (tab === "Gallery")
        return <GalleryWorkspaceV4 state={state} mutate={mutate} setModal={setModal} allowed={allowed}/>;
    const action = (ok: boolean, fn: () => void) => { if (ok)
        fn(); };
    if (tab === "Today")
        return <section className="workspace"><div className="alert-strip"><span>Thursday · Oct 8</span><b>4 actions need your attention</b><small>Fictional and session-local.</small></div><div className="metric-grid"><Metric label="New requests" value={`${state.requests.filter(r => r.status === "Request received").length}`} note="Open request queue" onClick={() => select("Requests")}/><Metric label="Active jobs" value={`${state.jobs.filter(j => j.status !== "Completed" && !j.archived).length}`} note="Open job pipeline" onClick={() => select("Jobs")}/><Metric label="Outstanding" value={money(outstanding)} note="Open invoices" onClick={() => select("Invoices & Payments")}/><Metric label="Collected" value={money(collected)} note="Open finances" onClick={() => select("Finances")}/></div><div className="dash-grid"><Panel title="Action queue" action="Open requests" onAction={() => select("Requests")}><Action title="New estimate request" meta={`${state.requests[0].id} · ${vehicleName(state, state.requests[0].vehicleId)}`} onClick={() => select("Requests", state.requests[0].id)}/><Action title="Quote awaiting approval" meta={`${state.quotes[0].id} · ${money(quoteTotal(state.quotes[0]))}`} onClick={() => select("Quotes", state.quotes[0].id)}/><Action title="Job ready for review" meta={`${state.jobs[0].id} · ${state.jobs[0].status}`} onClick={() => select("Jobs", state.jobs[0].id)}/><Action title="Outstanding invoice" meta={`${state.invoices[0].id} · ${money(Math.max(0, state.invoices[0].total - paidFor(state.invoices[0].id)))} due`} onClick={() => select("Invoices & Payments", state.invoices[0].id)}/></Panel><Panel title="Today’s schedule" action="Week view" onAction={() => select("Schedule")}>{state.appointments.slice(0, 2).map(a => <button className="appointment appointment-button" key={a.id} onClick={() => select("Schedule", a.id)}><b>{new Date(a.start).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</b><span><strong>{vehicleName(state, a.vehicleId)}</strong><small>{state.jobs.find(j => j.id === a.jobId)?.serviceIds.map(x => serviceName(state, x)).join(" + ")}</small></span><em>{state.team.find(t => t.id === a.technicianId)?.name}</em></button>)}</Panel></div></section>;
    if (tab === "Requests")
        return <Workspace title="Estimate requests" intro="Review vehicle needs, photos, preferences, notes, and quote readiness." action="+ Add request" onAction={() => setModal({ type: "customer" })} disabled={!allowed(tab, "Create")}><RecordTable heads={["Request", "Customer / vehicle", "Services", "Preferred", "Status", "Actions"]}>{state.requests.filter(r => !r.archived).map(r => <tr className={record === r.id ? "selected-row" : ""} key={r.id}><td><button className="record-link" onClick={() => select(tab, r.id)}>{r.id}</button><small>{r.created}</small></td><td><b>{customerName(state, r.customerId)}</b><small>{vehicleName(state, r.vehicleId)}</small></td><td>{r.serviceIds.map(x => serviceName(state, x)).join(", ") || "Needs review"}</td><td>{r.preferred}</td><td><span className="status">{r.status}</span></td><td><div className="row-actions"><button onClick={() => setModal({ type: "quote", id: r.id })} disabled={!allowed(tab, "Create")}>Create quote</button><button onClick={() => setModal({ type: "message", recordType: "Request", id: r.id, customerId: r.customerId })} disabled={!allowed(tab, "Send")}>Contact</button></div></td></tr>)}</RecordTable>{selectedRequest && <RecordDetail title={selectedRequest.id} close={() => select(tab)}><p><b>{customerName(state, selectedRequest.customerId)}</b> · {vehicleName(state, selectedRequest.vehicleId)}</p><p>{selectedRequest.notes || "No customer notes."}</p><p><b>Photos:</b> {selectedRequest.photos.length}</p><div className="actions"><button className="btn small" onClick={() => setModal({ type: "quote", id: selectedRequest.id })}>Create quote</button><button className="btn secondary small" onClick={() => setModal({ type: "message", recordType: "Request", id: selectedRequest.id, customerId: selectedRequest.customerId })}>Contact customer</button><button className="text-button" onClick={() => action(allowed(tab, "Archive"), () => mutate(s => { s.requests.find(x => x.id === selectedRequest.id)!.archived = true; }, "Request archived; connected history was preserved."))}>Archive</button></div></RecordDetail>}</Workspace>;
    if (tab === "Quotes")
        return <Workspace title="Quotes & estimates" intro="Itemized pricing, immutable approval snapshots, and customer decisions." action="+ New quote" onAction={() => setModal({ type: "quote" })} disabled={!allowed(tab, "Create")}><div className="cards-table">{state.quotes.filter(q => !q.archived).map(q => <article className={record === q.id ? "selected-card" : ""} key={q.id}><div><span className="status">{q.status}</span><small>Version {q.version} · expires {q.expires}</small></div><button className="record-title" onClick={() => select(tab, q.id)}>{q.id}</button><p>{customerName(state, q.customerId)}<br />{vehicleName(state, q.vehicleId)}</p><div className="mini-lines">{q.lines.map(l => <span key={l.id}>{l.label}<b>{money(l.unit * l.qty)}</b></span>)}</div><strong className="card-total">{money(quoteTotal(q))}</strong><div className="actions"><button className="btn small" onClick={() => nav(`/quote/${q.id}`)}>Preview</button><button className="btn secondary small" disabled={!allowed(tab, "Send") || !["Draft", "Ready to Send"].includes(q.status)} onClick={() => mutate(s => { const x = s.quotes.find(v => v.id === q.id)!; const before = x.status; x.status = "Sent"; s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Quotes", action: "Sent demo quote", record: x.id, before, after: "Sent" }); }, "Demo quote sent; no real message left the browser.")}>Simulate send</button><button className="text-button" disabled={!allowed(tab, "Edit")} onClick={() => setModal({ type: "quote", id: q.id })}>Edit / revise</button></div></article>)}</div>{selectedQuote && <RecordDetail title={`${selectedQuote.id} · Version ${selectedQuote.version}`} close={() => select(tab)}><p><b>{selectedQuote.status}</b> · {money(quoteTotal(selectedQuote))}</p><p>{selectedQuote.notes}</p><p>{selectedQuote.history.length} historical version(s) preserved.</p>{selectedQuote.status === "Approved" && !state.jobs.some(j => j.quoteId === selectedQuote.id) && <button className="btn small" onClick={() => mutate(s => { const q = s.quotes.find(x => x.id === selectedQuote.id)!; const id = uid("APEX-J", s.jobs); s.jobs.unshift({ id, quoteId: q.id, customerId: q.customerId, vehicleId: q.vehicleId, technicianId: "tm-alex", status: "Appointment Scheduled", serviceIds: state.requests.find(r => r.id === q.requestId)?.serviceIds || [], checklist: [{ label: "Condition documented", done: false }, { label: "Service complete", done: false }, { label: "Quality check", done: false }], notes: [], photos: [] }); s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Jobs", action: "Created job from approved quote", record: id, after: q.id }); }, "Job created once from the approved quote.")}>Create job from approved quote</button>}</RecordDetail>}</Workspace>;
    if (tab === "Schedule") {
        const visibleAppointments = state.appointments.filter(a => (scheduleTech === "All" || a.technicianId === scheduleTech) && (scheduleView === "Week" || a.start.startsWith("2026-10-08")));
        return <Workspace title="Schedule & dispatch" intro="Preferred times remain separate until an owner confirms an appointment." action="+ Appointment" onAction={() => setModal({ type: "appointment" })} disabled={!allowed(tab, "Create")}><div className="schedule-toolbar"><button className={scheduleView === "Day" ? "active" : ""} onClick={() => setScheduleView("Day")}>Day</button><button className={scheduleView === "Week" ? "active" : ""} onClick={() => setScheduleView("Week")}>Week</button><label>Technician<select value={scheduleTech} onChange={e => setScheduleTech(e.target.value)}><option value="All">All technicians</option>{state.team.filter(t => t.role.includes("Technician")).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label></div><p className="schedule-caption">{scheduleView === "Day" ? "Thursday · October 8, 2026" : "Week of October 5–11, 2026"} · {visibleAppointments.length} appointment(s)</p><div className="appointment-list">{visibleAppointments.map(a => <button className={record === a.id ? "schedule-card selected" : "schedule-card"} key={a.id} onClick={() => setModal({ type: "appointment", id: a.id })}><span>{new Date(a.start).toLocaleString()}</span><b>{vehicleName(state, a.vehicleId)}</b><small>{state.team.find(t => t.id === a.technicianId)?.name} · {a.duration} min · {a.location}</small><em>{a.status}</em></button>)}</div></Workspace>;
    }
    if (tab === "Jobs") {
        const order = ["Appointment Scheduled", "Vehicle Checked In", "Work In Progress", "Quality Check", "Ready for Pickup", "Completed"];
        const advance = (j: Job) => { const i = order.indexOf(j.status); if (i < 0 || i === order.length - 1)
            return; mutate(s => { const x = s.jobs.find(y => y.id === j.id)!; const before = x.status; x.status = order[i + 1]; x.notes.push(`Status moved to ${x.status}.`); s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Jobs", action: "Advanced job status", record: x.id, before, after: x.status }); }, `Job moved to ${order[i + 1]}.`); };
        return <Workspace title="Job pipeline" intro="Assignment, checklists, progress notes, photos, and controlled status changes." action="Create from approved quote" onAction={() => select("Quotes")}><div className="job-board">{order.slice(0, 5).map(col => <div key={col}><h3>{col}</h3>{state.jobs.filter(j => j.status === col && !j.archived).map(j => <article className={record === j.id ? "selected-card" : ""} key={j.id}><button className="record-link" onClick={() => select(tab, j.id)}>{j.id}</button><h4>{vehicleName(state, j.vehicleId)}</h4><p>{j.serviceIds.map(x => serviceName(state, x)).join(" + ")}</p><small>{state.team.find(t => t.id === j.technicianId)?.name || "Unassigned"}</small><button className="btn small" disabled={!allowed(tab, "Edit")} onClick={() => advance(j)}>Advance status</button></article>)}</div>)}</div>{selectedJob && <RecordDetail title={`${selectedJob.id} · ${selectedJob.status}`} close={() => select(tab)}><label>Assigned technician<select value={selectedJob.technicianId} disabled={!allowed(tab, "Edit")} onChange={e => mutate(s => { s.jobs.find(j => j.id === selectedJob.id)!.technicianId = e.target.value; }, "Technician assignment updated.")}>{state.team.filter(t => t.status === "Active" && t.role.includes("Technician")).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label><div className="checklist">{selectedJob.checklist.map((c, i) => <label key={c.label}><input type="checkbox" checked={c.done} onChange={() => mutate(s => { s.jobs.find(j => j.id === selectedJob.id)!.checklist[i].done = !c.done; }, "Checklist updated.")}/>{c.label}</label>)}</div><label>Internal progress note<textarea id="job-note" rows={3}/></label><button className="btn small" onClick={() => { const el = document.getElementById("job-note") as HTMLTextAreaElement; const val = el?.value.trim(); if (val)
            mutate(s => { s.jobs.find(j => j.id === selectedJob.id)!.notes.push(val); }, "Progress note saved."); }}>Add note</button><button className="btn secondary small" onClick={() => setModal({ type: "message", recordType: "Job", id: selectedJob.id, customerId: selectedJob.customerId })}>Contact customer</button>{selectedJob.status === "Completed" && !state.invoices.some(i => i.jobId === selectedJob.id) && <button className="btn small" onClick={() => mutate(s => { const q = s.quotes.find(q => q.id === selectedJob.quoteId); const id = uid("APEX-I", s.invoices); const lines = (q?.lines || []).map(l => ({ label: l.label, amount: l.qty * l.unit })); s.invoices.unshift({ id, jobId: selectedJob.id, customerId: selectedJob.customerId, lines, total: q ? quoteTotal(q) : 0, status: "Unpaid", created: now() }); }, "Invoice generated from the completed job.")}>Generate invoice</button>}</RecordDetail>}</Workspace>;
    }
    if (tab === "Customers & Vehicles")
        return <Workspace title="Customers & vehicles" intro="Every vehicle is tied to the right customer, history, quotes, jobs, invoices, and conversations." action="+ Add customer" onAction={() => setModal({ type: "customer" })} disabled={!allowed(tab, "Create")}><div className="customer-grid">{state.customers.filter(c => !c.archived).map(c => <article className={record === c.id ? "selected-card" : ""} key={c.id}><span>{c.name.split(" ").map(x => x[0]).join("")}</span><div><button className="record-title" onClick={() => select(tab, c.id)}>{c.name}</button><p>{c.email} · {c.phone}</p></div><ul>{state.vehicles.filter(v => v.customerId === c.id && !v.archived).map(v => <li key={v.id}><b>{vehicleName(state, v.id)}</b>{state.jobs.filter(j => j.vehicleId === v.id).length} job(s) · {state.quotes.filter(q => q.vehicleId === v.id).length} quote(s)</li>)}</ul><button className="row-action" onClick={() => setModal({ type: "message", recordType: "Customer", id: c.id, customerId: c.id })}>Contact</button></article>)}</div>{selectedCustomer && <CustomerDetail c={selectedCustomer} state={state} close={() => select(tab)} setModal={setModal} mutate={mutate}/>}</Workspace>;
    if (tab === "Services & Packages")
        return <Workspace title="Services & packages" intro="Add services, edit packages, choose pricing language, and control what appears publicly." action="+ Add service" onAction={() => setModal({ type: "service" })} disabled={!allowed(tab, "Create")}><div className="service-admin">{state.services.map((s, i) => <article key={s.id}><span>0{i + 1}</span><img src={s.image} alt=""/><div><h3>{s.name}</h3><p>{s.short}</p><small>{s.packages.length} packages · {s.priceMode}: {s.price}</small></div><button className="row-action" onClick={() => setModal({ type: "service", id: s.id })}>Edit</button><label className="switch"><input type="checkbox" checked={s.published} disabled={!allowed(tab, "Publish")} onChange={() => mutate(x => { const y = x.services.find(z => z.id === s.id)!; const before = y.published; y.published = !y.published; x.audit.unshift({ id: uid("AUD", x.audit), time: now(), actor: "Dana Ruiz", workspace: "Services & Packages", action: y.published ? "Published service" : "Hid service", record: y.id, before: String(before), after: String(y.published) }); }, s.published ? "Service hidden from the public site." : "Service published.")}/><i />{s.published ? "Published" : "Hidden"}</label></article>)}</div></Workspace>;
    if (tab === "Gallery")
        return <Workspace title="Gallery management" intro="Manage paired illustrative results, order, visibility, crop position, and archives." action="+ Add example" onAction={() => setModal({ type: "gallery" })} disabled={!allowed(tab, "Create")}><div className="admin-gallery">{state.gallery.filter(g => !g.archived).sort((a, b) => a.position - b.position).map((g, i) => <article className={record === g.id ? "selected-card" : ""} key={g.id}><div className="admin-gallery-img"><img src={g.image} alt={`${g.title} preview`} style={{ objectPosition: `${g.crop}% center` }}/><span>{g.published ? "Published" : "Hidden"}</span></div><div><small>{g.service} · {g.vehicleType}</small><h3>{g.title}</h3><p>{g.description}</p></div><div className="admin-gallery-actions"><button onClick={() => setModal({ type: "gallery", id: g.id })}>Edit / preview</button><button disabled={i === 0} onClick={() => mutate(s => { const prev = s.gallery.filter(x => !x.archived).sort((a, b) => a.position - b.position)[i - 1]; const cur = s.gallery.find(x => x.id === g.id)!; [cur.position, prev.position] = [prev.position, cur.position]; }, "Gallery order updated.")}>Move up</button><button onClick={() => mutate(s => { const x = s.gallery.find(y => y.id === g.id)!; x.published = !x.published; }, g.published ? "Example hidden." : "Example published.")}>{g.published ? "Hide" : "Publish"}</button><button onClick={() => mutate(s => { s.gallery.find(x => x.id === g.id)!.archived = true; }, "Gallery example archived; history preserved.")}>Archive</button></div></article>)}</div></Workspace>;
    if (tab === "Invoices & Payments")
        return <Workspace title="Invoices & payments" intro="Invoice status and job status stay separate through an authoritative simulated ledger." action="Review outstanding" onAction={() => { const i = state.invoices.find(x => x.status !== "Paid"); if (i)
            select(tab, i.id); }}><RecordTable heads={["Invoice", "Customer", "Job", "Total", "Net paid", "Balance", "Status", "Actions"]}>{state.invoices.map(i => { const paid = paidFor(i.id); return <tr className={record === i.id ? "selected-row" : ""} key={i.id}><td><button className="record-link" onClick={() => select(tab, i.id)}>{i.id}</button><small>{i.created}</small></td><td>{customerName(state, i.customerId)}</td><td>{i.jobId}</td><td>{money(i.total)}</td><td>{money(paid)}</td><td>{money(Math.max(0, i.total - paid))}</td><td><span className="status">{i.status}</span></td><td><div className="row-actions"><button onClick={() => nav(`/invoice/${i.id}`)}>Open</button><button onClick={() => setModal({ type: "message", recordType: "Invoice", id: i.id, customerId: i.customerId })}>Contact</button></div></td></tr>; })}</RecordTable></Workspace>;
    if (tab === "Finances") {
        const invoiced = state.invoices.reduce((a, i) => a + i.total, 0);
        const completed = state.jobs.filter(j => j.status === "Completed").length;
        const avg = state.invoices.length ? invoiced / state.invoices.length : 0;
        const costs = collected * .34;
        const revenue = revenueByService(state);
        const maxRevenue = Math.max(...revenue.map(x => x.amount), 1);
        return <Workspace title="Financial overview" intro="All amounts are simulated and derived from the connected invoices and transaction ledger." action="Current demo period" onAction={() => { }} disabled><div className="finance-kpis"><Metric label="Money collected" value={money(collected)} note="Payments minus refunds"/><Metric label="Outstanding" value={money(outstanding)} note="Invoice total minus net payments"/><Metric label="Refunds" value={money(refunds)} note="Reduces net collected"/><Metric label="Completed jobs" value={`${completed}`} note="Operational status only"/><Metric label="Average job value" value={money(avg)} note="Invoiced work ÷ billable jobs"/><Metric label="Illustrative gross profit" value={money(collected - costs)} note="Net collected minus 34% modeled direct costs"/></div><div className="finance-grid"><Panel title="Revenue by service" action="Allocated from collected invoice lines"><div className="bars">{revenue.map(({ service, amount }) => <div key={service.id}><span>{service.name}</span><i style={{ width: `${Math.max(8, (amount / maxRevenue) * 100)}%` }}/><b>{money(amount)}</b></div>)}</div></Panel><Panel title="Recent transactions" action="Authoritative ledger">{state.transactions.map(t => <div className="transaction" key={t.id}><span>{t.type === "Payment" ? "+" : "−"}</span><div><b>{t.type} · {t.invoiceId}</b><small>{t.date} · {t.note}</small></div><strong className={t.type === "Refund" ? "negative" : ""}>{t.type === "Refund" ? "−" : ""}{money(t.amount)}</strong></div>)}</Panel></div><p className="footnote">Revenue by service allocates each invoice’s net collected amount across its non-tax service lines. Illustrative gross profit uses a modeled direct-cost assumption of 34% of net collected revenue; it excludes overhead, payroll, rent, taxes, and other real-world costs. Quotes and approved work are not revenue.</p></Workspace>;
    }
    if (tab === "Website Content")
        return <WebsiteCMS state={state} mutate={mutate} nav={nav} allowed={allowed}/>;
    if (tab === "Team & Access")
        return <Workspace title="Team & access" intro="Role presets and granular permissions control visible workspaces and permitted actions." action="Invite teammate" onAction={() => mutate(s => { s.team.push({ id: uid("tm", s.team), name: "Sample Invite", email: "invite@example.test", role: "Front Desk", status: "Pending", permissions: basePermissions(["Today", "Requests", "Schedule", "Customers"], ["View", "Create", "Edit", "Send"]) }); s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Team & Access", action: "Created pending invitation", record: "Sample Invite" }); }, "Pending demo invitation created; no real email was sent.")} disabled={!allowed(tab, "Manage")}><RecordTable heads={["Team member", "Role", "Access", "Status", "Actions"]}>{state.team.map(t => <tr key={t.id}><td><b>{t.name}</b><small>{t.email}</small></td><td>{t.role}</td><td>{t.role === "Owner" ? "All workspaces" : `${t.permissions.length} workspace(s)`}</td><td><span className="status">{t.status}</span></td><td>{t.role !== "Owner" && <button className="row-action" onClick={() => setModal({ type: "permissions", id: t.id })}>Edit access</button>}</td></tr>)}</RecordTable><div className="permission-note"><b>Action-layer safeguards</b><p>Technicians see assigned-job tools only. Pending and revoked members cannot act. The final owner cannot be demoted or revoked, and preview mode never grants new access.</p></div></Workspace>;
    if (tab === "Activity & Audit")
        return <Workspace title="Activity & audit" intro="An append-only demonstration history of operational, content, financial, and access changes." action="Newest first" onAction={() => { }} disabled><div className="audit">{state.audit.map((a, i) => <div key={`${a.id}-${i}`}><i>{String(i + 1).padStart(2, "0")}</i><span><b>{a.action}</b><small>{a.time} · {a.actor} · {a.workspace} · {a.record}</small>{(a.before || a.after) && <em>{a.before || "—"} → {a.after || "—"}</em>}</span></div>)}</div></Workspace>;
    return <Workspace title="Demo settings" intro="Understand the boundaries of this portfolio demonstration and restore the starting records." action="Session controls" onAction={() => { }} disabled><div className="settings-grid"><article><p className="kicker blue">DEMO INFORMATION</p><h2>Safe by design.</h2><ul><li>No real customers, vehicles, credentials, or staff</li><li>No live email, SMS, authentication, or payment provider</li><li>Uploads and records remain in this browser session</li><li>Tracking references match only this visitor’s isolated records</li><li>Public access remains separate from this fictional role preview</li></ul></article><article className="danger-zone"><p className="kicker">RESET DEMO</p><h2>Restore the starting story.</h2><p>Removes session-created requests, status changes, simulated payments, messages, access edits, and content changes, then restores every original fictional record.</p><button className="btn" disabled={!allowed(tab, "Manage")} onClick={() => setModal({ type: "confirm" })}>Reset Demo</button></article></div></Workspace>;
}
function ScheduleWorkspaceV3({ state, setModal, allowed }: {
    state: DemoState;
    setModal: (m: ModalState) => void;
    allowed: (t: string, a?: string) => boolean;
}) { const [view, setView] = useState<"Day" | "Week">("Week"); const [focus, setFocus] = useState("2026-10-08"); const [tech, setTech] = useState("All"); const [status, setStatus] = useState("All"); const shift = (days: number) => { const d = new Date(`${focus}T12:00:00`); d.setDate(d.getDate() + days); setFocus(d.toISOString().slice(0, 10)); }; const focusDate = new Date(`${focus}T12:00:00`); const monday = new Date(focusDate); monday.setDate(focusDate.getDate() - ((focusDate.getDay() + 6) % 7)); const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(monday.getDate() + i); return d; }); const filtered = state.appointments.filter(a => (tech === "All" || a.technicianId === tech) && (status === "All" || a.status === status)); const dayItems = filtered.filter(a => a.start.slice(0, 10) === focus).sort((a, b) => a.start.localeCompare(b.start)); return <Workspace title="Schedule & dispatch" intro="A visual plan for confirmed work. Customer-preferred times remain separate on the request." action="+ Appointment" onAction={() => setModal({ type: "appointment" })} disabled={!allowed("Schedule", "Create")}><div className="calendar-toolbar"><div className="view-switch"><button className={view === "Day" ? "active" : ""} onClick={() => setView("Day")}>Day</button><button className={view === "Week" ? "active" : ""} onClick={() => setView("Week")}>Week</button></div><div className="date-nav"><button aria-label="Previous date" onClick={() => shift(view === "Day" ? -1 : -7)}>←</button><button onClick={() => setFocus("2026-10-08")}>Today</button><button aria-label="Next date" onClick={() => shift(view === "Day" ? 1 : 7)}>→</button><b>{view === "Day" ? focusDate.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }) : `Week of ${monday.toLocaleDateString([], { month: "short", day: "numeric" })}`}</b></div><label>Technician<select value={tech} onChange={e => setTech(e.target.value)}><option value="All">All</option>{state.team.filter(t => t.status === "Active" && t.role.includes("Technician")).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label><label>Status<select value={status} onChange={e => setStatus(e.target.value)}><option>All</option>{Array.from(new Set(state.appointments.map(a => a.status))).map(x => <option key={x}>{x}</option>)}</select></label></div>{view === "Day" ? <div className="day-calendar"><div className="time-rail">{Array.from({ length: 11 }, (_, i) => <span key={i}>{new Date(`2026-10-08T${String(i + 8).padStart(2, "0")}:00`).toLocaleTimeString([], { hour: "numeric" })}</span>)}</div><div className="day-track">{Array.from({ length: 11 }, (_, i) => <i key={i}/>)}{dayItems.map(a => { const d = new Date(a.start); const top = ((d.getHours() * 60 + d.getMinutes() - 480) / 600) * 100; const height = Math.max(8, a.duration / 600 * 100); return <button className={`calendar-event status-${a.status.toLowerCase().replace(/\s+/g, "-")}`} style={{ top: `${Math.max(0, top)}%`, height: `${Math.min(100 - Math.max(0, top), height)}%` }} key={a.id} onClick={() => setModal({ type: "appointment", id: a.id })}><b>{d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} · {vehicleName(state, a.vehicleId)}</b><span>{state.team.find(t => t.id === a.technicianId)?.name} · {a.duration} min</span><small>{a.status}</small></button>; })}</div></div> : <div className="week-calendar">{days.map(d => { const key = d.toISOString().slice(0, 10); const appointments = filtered.filter(a => a.start.slice(0, 10) === key).sort((a, b) => a.start.localeCompare(b.start)); return <section className={key === "2026-10-08" ? "week-day current" : "week-day"} key={key}><header><b>{d.toLocaleDateString([], { weekday: "short" })}</b><span>{d.getDate()}</span></header><div>{appointments.map(a => <button key={a.id} className="week-event" onClick={() => setModal({ type: "appointment", id: a.id })}><b>{new Date(a.start).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</b><span>{vehicleName(state, a.vehicleId)}</span><small>{state.team.find(t => t.id === a.technicianId)?.name} · {a.duration} min · {a.status}</small></button>)}{!appointments.length && <p>No appointments</p>}</div></section>; })}</div>}<div className="mobile-agenda"><h3>{focusDate.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}</h3>{dayItems.map(a => <button className="agenda-event" key={a.id} onClick={() => setModal({ type: "appointment", id: a.id })}><b>{new Date(a.start).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</b><span>{vehicleName(state, a.vehicleId)}</span><small>{state.team.find(t => t.id === a.technicianId)?.name} · {a.duration} min · {a.status}</small></button>)}{!dayItems.length && <p className="empty-inline">No appointments on this day.</p>}</div></Workspace>; }
function JobsWorkspaceV3({ state, mutate, nav, select, setModal, allowed, record, viewer }: {
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    nav: (s: string) => void;
    select: (t: string, r?: string) => void;
    setModal: (m: ModalState) => void;
    allowed: (t: string, a?: string) => boolean;
    record: string;
    viewer: TeamMember;
}) { const [mobileStage, setMobileStage] = useState<string>("All active"); const visibleJobs = state.jobs.filter(j => !j.archived && (viewer.role !== "Technician" || j.technicianId === viewer.id)); const selected = visibleJobs.find(j => j.id === record); const nextStatus = (job: Job) => JOB_STAGES[JOB_STAGES.indexOf(job.status as typeof JOB_STAGES[number]) + 1]; const advance = (job: Job) => { const next = nextStatus(job); if (!next)
    return; if (!statusChangeAllowed(job, next)) {
    alert(next === "Quality Check" ? "Complete the service checklist before quality review." : "Complete quality inspection before marking this job ready for pickup.");
    return;
} mutate(s => { const j = s.jobs.find(x => x.id === job.id)!; const before = j.status; j.status = next; (j.statusHistory ??= []).push({ status: next, time: now(), actor: viewer.name }); j.notes.push(`Status moved to ${next}.`); s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: viewer.name, workspace: "Jobs", action: next === "Quality Check" ? "Marked work ready for quality review" : "Changed job status", record: j.id, before, after: next }); }, `Job moved to ${next}.`); }; const shownStages = mobileStage === "All active" ? JOB_STAGES : JOB_STAGES.filter(x => x === mobileStage); return <Workspace title="Job pipeline" intro={viewer.role === "Technician" ? "Your assigned work only. Update checklists, notes, photos, and permitted stages." : "Compact stages connect approved quotes, appointments, technicians, photos, invoices, and payments."} action="Create from approved quote" onAction={() => select("Quotes")} disabled={viewer.role === "Technician"}><label className="mobile-stage">Pipeline stage<select value={mobileStage} onChange={e => setMobileStage(e.target.value)}><option>All active</option>{JOB_STAGES.map(x => <option key={x}>{x}</option>)}</select></label><div className="job-board-v3">{shownStages.map(stage => <section key={stage}><header><h3>{stage}</h3><span>{visibleJobs.filter(j => j.status === stage).length}</span></header>{visibleJobs.filter(j => j.status === stage).map(j => { const appointment = state.appointments.find(a => a.id === j.appointmentId); return <article className={record === j.id ? "selected-card" : ""} key={j.id}><button className="record-title" onClick={() => select("Jobs", j.id)}>{j.id}</button><b>{customerName(state, j.customerId)}</b><p>{vehicleName(state, j.vehicleId)}</p><small>{j.serviceIds.map(x => serviceName(state, x)).join(" + ")}</small><dl><dt>Technician</dt><dd>{state.team.find(t => t.id === j.technicianId)?.name || "Unassigned"}</dd><dt>Appointment</dt><dd>{appointment ? new Date(appointment.start).toLocaleString() : "Not scheduled"}</dd></dl><button className="btn small" onClick={() => select("Jobs", j.id)}>Open job</button>{nextStatus(j) && <button className="text-button" disabled={!allowed("Jobs", "Edit")} onClick={() => advance(j)}>Next: {nextStatus(j)}</button>}</article>; })}</section>)}</div>{selected && <JobDetailV3 job={selected} state={state} mutate={mutate} nav={nav} select={select} setModal={setModal} allowed={allowed} viewer={viewer} close={() => select("Jobs")}/>}</Workspace>; }
function JobDetailV3({ job, state, mutate, nav, select, setModal, allowed, viewer, close }: {
    job: Job;
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    nav: (s: string) => void;
    select: (t: string, r?: string) => void;
    setModal: (m: ModalState) => void;
    allowed: (t: string, a?: string) => boolean;
    viewer: TeamMember;
    close: () => void;
}) { const [note, setNote] = useState(""); const [photoError, setPhotoError] = useState(""); const [photoProgress, setPhotoProgress] = useState(""); const [category, setCategory] = useState<SessionPhoto["category"]>("Work progress"); const appointment = state.appointments.find(a => a.id === job.appointmentId); const quote = viewer.role === "Technician" ? undefined : state.quotes.find(q => q.id === job.quoteId); const invoice = viewer.role === "Technician" ? undefined : state.invoices.find(i => i.jobId === job.id); const paid = invoice ? state.transactions.filter(t => t.invoiceId === invoice.id).reduce((sum, t) => sum + (t.type === "Payment" ? t.amount : -t.amount), 0) : 0; const canEdit = allowed("Jobs", "Edit"); const addPhotos = async (files: FileList | null, replaceId?: string) => { if (!files?.length)
    return; setPhotoError(""); try {
    const source = replaceId ? [files[0]] : Array.from(files);
    const created: SessionPhoto[] = [];
    for (let i = 0; i < source.length; i++) {
        setPhotoProgress(`Optimizing ${i + 1} of ${source.length}…`);
        created.push(await optimizePhoto(source[i], category));
    }
    const current = replaceId ? job.photos.filter(p => p.id !== replaceId) : job.photos;
    if (photoDataSize([...current, ...created]) > SESSION_PHOTO_BUDGET)
        throw new Error("Temporary photo storage is full. Remove a job photo before adding another.");
    mutate(s => { const target = s.jobs.find(j => j.id === job.id)!; target.photos = replaceId ? target.photos.map(p => p.id === replaceId ? created[0] : p) : [...target.photos, ...created]; s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: viewer.name, workspace: "Jobs", action: replaceId ? "Replaced progress photo" : "Added progress photo", record: job.id, after: category }); }, "Job photo optimized and saved in this session.");
    setPhotoProgress("Photo ready.");
}
catch (e) {
    setPhotoError(e instanceof Error ? e.message : "Photo could not be processed.");
    setPhotoProgress("");
} }; const createInvoice = () => mutate(s => { const q = s.quotes.find(x => x.id === job.quoteId); if (!q || s.invoices.some(i => i.jobId === job.id))
    return; const id = uid("APEX-I", s.invoices); const lines = q.lines.map(l => ({ label: l.label, amount: l.qty * l.unit })); s.invoices.unshift({ id, jobId: job.id, customerId: job.customerId, lines, total: quoteTotal(q), status: "Unpaid", created: now() }); s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: viewer.name, workspace: "Invoices", action: "Generated invoice", record: id, after: job.id }); }, "Invoice generated from the approved quote."); return <RecordDetail title={`${job.id} · ${job.status}`} close={close}><div className="job-summary"><p><small>Customer</small>{viewer.role === "Technician" ? <b>Assigned service customer</b> : <button onClick={() => select("Customers & Vehicles", job.customerId)}>{customerName(state, job.customerId)}</button>}</p><p><small>Vehicle</small><b>{vehicleName(state, job.vehicleId)}</b></p><p><small>Services</small><b>{job.serviceIds.map(x => serviceName(state, x)).join(" + ")}</b></p></div>{viewer.role !== "Technician" && <div className="connected-actions"><button onClick={() => select("Quotes", job.quoteId)}>View quote</button>{appointment && <button onClick={() => setModal({ type: "appointment", id: appointment.id })}>View appointment</button>}</div>}<label>Assigned technician<select value={job.technicianId} disabled={!canEdit || viewer.role === "Technician"} onChange={e => mutate(s => { const target = s.jobs.find(x => x.id === job.id)!; const before = target.technicianId; target.technicianId = e.target.value; if (target.appointmentId)
    s.appointments.find(a => a.id === target.appointmentId)!.technicianId = e.target.value; s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: viewer.name, workspace: "Jobs", action: "Reassigned technician", record: job.id, before, after: e.target.value }); }, "Technician updated across the job and appointment.")}>{state.team.filter(t => t.status === "Active" && t.role.includes("Technician")).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label><h3>Service checklist</h3><div className="checklist">{job.checklist.map((item, i) => <label key={item.label}><input type="checkbox" disabled={!canEdit} checked={item.done} onChange={() => mutate(s => { const target = s.jobs.find(x => x.id === job.id)!; target.checklist[i].done = !target.checklist[i].done; s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: viewer.name, workspace: "Jobs", action: target.checklist[i].done ? "Completed checklist item" : "Reopened checklist item", record: job.id, after: item.label }); }, "Checklist saved.")}/>{item.label}</label>)}</div><label>Internal progress note<textarea rows={3} value={note} onChange={e => setNote(e.target.value)}/></label><button className="btn small" disabled={!canEdit || !note.trim()} onClick={() => { mutate(s => { s.jobs.find(x => x.id === job.id)!.notes.push(note); s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: viewer.name, workspace: "Jobs", action: "Added progress note", record: job.id }); }, "Progress note added."); setNote(""); }}>Add note</button><div className="note-list">{job.notes.map((n, i) => <p key={i}>{n}</p>)}</div><h3>Progress photos</h3><div className="photo-tools"><select aria-label="Photo category" value={category} onChange={e => setCategory(e.target.value as SessionPhoto["category"])}>{["Check-in", "Before service", "Work progress", "Quality inspection", "Completed work"].map(x => <option key={x}>{x}</option>)}</select><label className="btn secondary small">Add photos<input type="file" multiple accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/*" onChange={e => addPhotos(e.target.files)} disabled={!canEdit}/></label><label className="btn secondary small">Use camera<input type="file" accept="image/*" capture="environment" onChange={e => addPhotos(e.target.files)} disabled={!canEdit}/></label></div>{photoProgress && <p className="form-status">{photoProgress}</p>}{photoError && <p className="error">{photoError}</p>}<div className="job-photos">{job.photos.map(photo => <figure key={photo.id}><img src={photo.data} alt={photo.caption || `${photo.category} job photo`}/><figcaption><b>{photo.category}</b><input aria-label={`Caption for ${photo.name}`} value={photo.caption} placeholder="Add caption" onChange={e => mutate(s => { s.jobs.find(x => x.id === job.id)!.photos.find(p => p.id === photo.id)!.caption = e.target.value; })}/><span><label>Replace<input type="file" accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/*" onChange={e => addPhotos(e.target.files, photo.id)}/></label><button onClick={() => confirm("Remove this session-local photo?") && mutate(s => { const target = s.jobs.find(x => x.id === job.id)!; target.photos = target.photos.filter(p => p.id !== photo.id); s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: viewer.name, workspace: "Jobs", action: "Removed progress photo", record: job.id, after: photo.category }); }, "Photo removed.")}>Remove</button></span></figcaption></figure>)}</div><h3>Status history</h3><div className="status-history">{(job.statusHistory || []).map((h, i) => <p key={`${h.status}-${i}`}><b>{h.status}</b><span>{h.time} · {h.actor}</span></p>)}</div>{invoice ? <div className="invoice-summary"><small>Invoice</small><button onClick={() => nav(`/invoice/${invoice.id}`)}>{invoice.id} · {invoice.status}</button><b>{money(Math.max(0, invoice.total - paid))} due</b></div> : viewer.role !== "Technician" && job.status === "Completed" && <button className="btn" onClick={createInvoice}>Create invoice</button>}<button className="btn secondary" onClick={() => setModal({ type: "message", recordType: "Job", id: job.id, customerId: job.customerId })}>Preview customer message</button>{quote && <p className="footnote">Approved quote version {quote.version} remains the job’s pricing snapshot. {invoice && `Simulated payments recorded: ${money(paid)}.`}</p>}</RecordDetail>; }
function WebsiteCMS({ state, mutate, nav, allowed }: {
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    nav: (s: string) => void;
    allowed: (t: string, a?: string) => boolean;
}) { const [draft, setDraft] = useState(state.cms); const [status, setStatus] = useState("All changes saved in this session."); const upload = async (e: ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (!f)
    return; if (!["image/jpeg", "image/png", "image/webp"].includes(f.type) || f.size > 2000000) {
    setStatus("Use a JPEG, PNG, or WebP image up to 2 MB.");
    return;
} const data = await new Promise<string>(resolve => { const r = new FileReader(); r.onload = () => resolve(String(r.result)); r.readAsDataURL(f); }); setDraft(d => ({ ...d, heroImage: data })); setStatus("New image is ready to save and publish."); }; const save = (publish = false) => mutate(s => { const before = s.cms.published; s.cms = { ...draft, published: publish || draft.published }; s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Website Content", action: publish ? "Published website content" : "Saved website content", record: "Homepage", before: String(before), after: String(s.cms.published) }); }, publish ? "Website content published." : "Content draft saved in this session."); return <Workspace title="Website content" intro="Edit routine public content, preview it, and publish without touching operational records." action="Preview public site" onAction={() => nav("/")}><div className="cms"><div className="cms-preview"><img src={draft.heroImage} alt="Hero preview" style={{ objectPosition: `50% ${draft.crop}%` }}/><div><p className="kicker blue">LIVE PREVIEW</p><h2>{draft.heroTitle}</h2><p>{draft.heroBody}</p></div></div><form onSubmit={e => { e.preventDefault(); save(false); }}><label>Homepage headline<input value={draft.heroTitle} onChange={e => setDraft({ ...draft, heroTitle: e.target.value })}/></label><label>Homepage description<textarea rows={3} value={draft.heroBody} onChange={e => setDraft({ ...draft, heroBody: e.target.value })}/></label><label>About content<textarea rows={3} value={draft.about} onChange={e => setDraft({ ...draft, about: e.target.value })}/></label><label>Mission statement<textarea rows={2} value={draft.mission} onChange={e => setDraft({ ...draft, mission: e.target.value })}/></label><label>Business motto<input value={draft.motto} onChange={e => setDraft({ ...draft, motto: e.target.value })}/></label><label>Contact information<input value={draft.contact} onChange={e => setDraft({ ...draft, contact: e.target.value })}/></label><label>Business hours<input value={draft.hours} onChange={e => setDraft({ ...draft, hours: e.target.value })}/></label><label>Replace hero image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload}/></label><label>Image position<input type="range" min="0" max="100" value={draft.crop} onChange={e => setDraft({ ...draft, crop: Number(e.target.value) })}/></label><button type="button" className="sample-link" onClick={() => setDraft({ ...draft, heroImage: initialState.cms.heroImage, crop: initialState.cms.crop })}>Restore original image and crop</button><label className="check"><input type="checkbox" checked={draft.published} onChange={e => setDraft({ ...draft, published: e.target.checked })}/>Public content published</label><div className="actions"><button className="btn secondary small" disabled={!allowed("Website Content", "Edit")}>Save draft</button><button type="button" className="btn small" disabled={!allowed("Website Content", "Publish")} onClick={() => save(true)}>Publish changes</button></div><p className="form-status">{status}</p></form></div></Workspace>; }
function CustomerDetail({ c, state, close, setModal, mutate }: {
    c: Customer;
    state: DemoState;
    close: () => void;
    setModal: (m: ModalState) => void;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
}) { const vehicles = state.vehicles.filter(v => v.customerId === c.id && !v.archived); return <RecordDetail title={c.name} close={close}><p>{c.email} · {c.phone}</p><p>{c.notes}</p><h3>Vehicles</h3>{vehicles.map(v => <div className="detail-row" key={v.id}><b>{vehicleName(state, v.id)}</b><span>{v.details}</span></div>)}<h3>Connected history</h3><div className="history-grid"><span>{state.requests.filter(x => x.customerId === c.id).length}<small>Requests</small></span><span>{state.quotes.filter(x => x.customerId === c.id).length}<small>Quotes</small></span><span>{state.jobs.filter(x => x.customerId === c.id).length}<small>Jobs</small></span><span>{state.invoices.filter(x => x.customerId === c.id).length}<small>Invoices</small></span><span>{state.messages.filter(x => x.customerId === c.id).length}<small>Messages</small></span></div><h3>Communication timeline</h3>{state.messages.filter(m => m.customerId === c.id).map(m => <div className="detail-row" key={m.id}><b>{m.template} · {m.channel}</b><span>{m.date} · {m.recordType} {m.recordId}</span><p>{m.body}</p></div>)}<div className="actions"><button className="btn small" onClick={() => setModal({ type: "message", recordType: "Customer", id: c.id, customerId: c.id })}>Contact customer</button><button className="btn secondary small" onClick={() => { const model = prompt("Fictional vehicle model", "Nova Touring"); if (!model)
    return; mutate(s => s.vehicles.push({ id: uid("veh", s.vehicles), customerId: c.id, year: "2024", make: "Aster", model, color: "Graphite", details: "Added in demo session" }), "Vehicle added and linked to this customer."); }}>Add vehicle</button></div></RecordDetail>; }
function Workspace({ title, intro, action, onAction, disabled = false, children }: {
    title: string;
    intro: string;
    action: string;
    onAction: () => void;
    disabled?: boolean;
    children: React.ReactNode;
}) { return <section className="workspace"><div className="workspace-head"><div><h2>{title}</h2><p>{intro}</p></div><button className="btn secondary small" onClick={onAction} disabled={disabled}>{action}</button></div>{children}</section>; }
function Metric({ label, value, note, onClick }: {
    label: string;
    value: string;
    note: string;
    onClick?: () => void;
}) { return <button className="metric" onClick={onClick} disabled={!onClick}><span>{label}</span><b>{value}</b><small>{note}</small></button>; }
function Panel({ title, action, onAction, children }: {
    title: string;
    action: string;
    onAction?: () => void;
    children: React.ReactNode;
}) { return <section className="panel"><header><h2>{title}</h2>{onAction ? <button onClick={onAction}>{action}</button> : <span>{action}</span>}</header>{children}</section>; }
function Action({ title, meta, onClick }: {
    title: string;
    meta: string;
    onClick: () => void;
}) { const [hidden, setHidden] = useState(false); if (hidden)
    return null; return <div className="action-row"><i>!</i><span><b>{title}</b><small>{meta}</small></span><button onClick={onClick}>View</button><button onClick={() => setHidden(true)}>Dismiss</button></div>; }
function RecordTable({ heads, children }: {
    heads: string[];
    children: React.ReactNode;
}) { return <div className="table-wrap"><table><thead><tr>{heads.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>; }
function RecordDetail({ title, close, children }: {
    title: string;
    close: () => void;
    children: React.ReactNode;
}) { return <aside className="record-detail"><header><div><p className="kicker blue">SELECTED RECORD</p><h2>{title}</h2></div><button aria-label="Close record" onClick={close}>×</button></header>{children}</aside>; }
function GalleryWorkspaceV4({ state, mutate, setModal, allowed }: {
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    setModal: (m: ModalState) => void;
    allowed: (t: string, a?: string) => boolean;
}) {
    const active = state.gallery.filter(g => !g.archived).sort((a, b) => a.position - b.position);
    const archived = state.gallery.filter(g => g.archived).sort((a, b) => a.position - b.position);
    const recordAudit = (s: DemoState, action: string, record: GalleryProject, before?: string, after?: string) => s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Gallery", action, record: record.id, before, after });
    const move = (id: string, direction: -1 | 1) => mutate(s => {
        const ordered = s.gallery.filter(g => !g.archived).sort((a, b) => a.position - b.position);
        const index = ordered.findIndex(g => g.id === id);
        const target = ordered[index + direction];
        const current = ordered[index];
        if (!current || !target) return;
        [current.position, target.position] = [target.position, current.position];
        recordAudit(s, "Reordered gallery examples", current, String(index + 1), String(index + direction + 1));
    }, "Gallery order updated on the public site.");
    const togglePublished = (id: string) => mutate(s => {
        const record = s.gallery.find(g => g.id === id)!;
        const before = record.published;
        record.published = !record.published;
        recordAudit(s, record.published ? "Published gallery example" : "Hid gallery example", record, String(before), String(record.published));
    }, "Gallery visibility updated.");
    const toggleFeatured = (id: string) => mutate(s => {
        const record = s.gallery.find(g => g.id === id)!;
        const before = record.featured;
        record.featured = !record.featured;
        recordAudit(s, record.featured ? "Featured gallery example" : "Removed gallery feature", record, String(before), String(record.featured));
    }, "Homepage feature selection updated.");
    const archive = (id: string) => mutate(s => {
        const record = s.gallery.find(g => g.id === id)!;
        record.archived = true;
        record.published = false;
        recordAudit(s, "Archived gallery example", record, "Active", "Archived");
    }, "Gallery example archived; its history is preserved.");
    const restore = (id: string) => mutate(s => {
        const record = s.gallery.find(g => g.id === id)!;
        record.archived = false;
        record.published = false;
        record.position = Math.max(0, ...s.gallery.filter(g => !g.archived).map(g => g.position)) + 1;
        recordAudit(s, "Restored gallery example", record, "Archived", "Hidden draft");
    }, "Gallery example restored as a hidden draft.");
    return <Workspace title="Gallery management" intro="Every public example comes from this list. Review the pair, assign it correctly, then choose where it appears." action="+ Add gallery example" onAction={() => setModal({ type: "gallery" })} disabled={!allowed("Gallery", "Create")}><div className="gallery-admin-summary"><span><b>{active.length}</b> active examples</span><span><b>{active.filter(g => g.published).length}</b> published</span><span><b>{active.filter(g => g.featured).length}</b> featured</span><span><b>{archived.length}</b> archived</span></div><div className="admin-gallery admin-gallery-v4">{active.map((g, i) => <article key={g.id}><div className="admin-gallery-pair"><img src={g.beforeImage || g.image} alt={`${g.title} before preview`}/><img src={g.afterImage || g.image} alt={`${g.title} after preview`}/><span>Before</span><span>After</span></div><div className="admin-gallery-copy"><div className="gallery-status-row"><span className={g.published ? "status published" : "status"}>{g.published ? "Published" : "Hidden draft"}</span>{g.featured && <span className="status featured">Featured</span>}</div><small>{g.service} · {g.vehicleType}</small><h3>{g.title}</h3><p>{g.description}</p></div><div className="admin-gallery-actions"><button disabled={!allowed("Gallery", "Edit")} onClick={() => setModal({ type: "gallery", id: g.id })}>Edit & preview</button><button disabled={!allowed("Gallery", "Edit") || i === 0} onClick={() => move(g.id, -1)}>Move up</button><button disabled={!allowed("Gallery", "Edit") || i === active.length - 1} onClick={() => move(g.id, 1)}>Move down</button><button disabled={!allowed("Gallery", "Edit")} onClick={() => toggleFeatured(g.id)}>{g.featured ? "Remove feature" : "Feature"}</button><button disabled={!allowed("Gallery", "Publish")} onClick={() => togglePublished(g.id)}>{g.published ? "Hide" : "Publish"}</button><button className="danger-text" disabled={!allowed("Gallery", "Archive")} onClick={() => archive(g.id)}>Archive</button></div></article>)}</div>{archived.length > 0 && <section className="archived-gallery"><div className="section-head"><div><p className="kicker">ARCHIVED EXAMPLES</p><h2>History stays available.</h2></div></div>{archived.map(g => <article key={g.id}><img src={g.afterImage || g.image} alt=""/><div><b>{g.title}</b><small>{g.service} · {g.vehicleType}</small></div><button disabled={!allowed("Gallery", "Archive")} onClick={() => restore(g.id)}>Restore as hidden draft</button></article>)}</section>}</Workspace>;
}
function AdminModal({ modal, close, state, mutate, nav, select, allowed, reset }: {
    modal: NonNullable<ModalState>;
    close: () => void;
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    nav: (s: string) => void;
    select: (t: string, r?: string) => void;
    allowed: (t: string, a?: string) => boolean;
    reset: () => void;
}) { return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && close()}><div className="modal-card" role="dialog" aria-modal="true">{modal.type === "quote" ? <QuoteEditor requestId={modal.id} state={state} mutate={mutate} close={close} nav={nav}/> : modal.type === "message" ? <MessageEditor modal={modal} state={state} mutate={mutate} close={close}/> : modal.type === "appointment" ? <AppointmentEditorV3 id={modal.id} state={state} mutate={mutate} close={close} select={select}/> : modal.type === "customer" ? <CustomerEditor state={state} mutate={mutate} close={close}/> : modal.type === "gallery" ? <GalleryEditor id={modal.id} state={state} mutate={mutate} close={close} canEdit={allowed("Gallery", "Edit")} canPublish={allowed("Gallery", "Publish")}/> : modal.type === "service" ? <ServiceEditor id={modal.id} state={state} mutate={mutate} close={close}/> : modal.type === "permissions" ? <PermissionEditor id={modal.id!} state={state} mutate={mutate} close={close}/> : <ConfirmReset close={close} reset={reset}/>}</div></div>; }
function ModalHead({ title, body, close }: {
    title: string;
    body: string;
    close: () => void;
}) { return <header className="modal-head"><div><p className="kicker blue">DEMONSTRATION WORKFLOW</p><h2>{title}</h2><p>{body}</p></div><button aria-label="Close" onClick={close}>×</button></header>; }
function QuoteEditor({ requestId, state, mutate, close, nav }: {
    requestId?: string;
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    close: () => void;
    nav: (s: string) => void;
}) { const existing = state.quotes.find(q => q.id === requestId); const req = state.requests.find(r => r.id === requestId) || state.requests.find(r => r.id === existing?.requestId); const [customerId, setCustomerId] = useState(existing?.customerId || req?.customerId || state.customers[0].id); const vehicles = state.vehicles.filter(v => v.customerId === customerId); const [vehicleId, setVehicleId] = useState(existing?.vehicleId || req?.vehicleId || vehicles[0]?.id); const defaultLines = existing?.lines || req?.serviceIds.map((id, i) => { const s = state.services.find(x => x.id === id)!; const number = Number(s.price.replace(/[^0-9]/g, "")) || 0; return { id: `line-${i}`, kind: "Service" as const, label: s.name, qty: 1, unit: number, taxable: true }; }) || [{ id: "line-1", kind: "Service" as const, label: "Studio service", qty: 1, unit: 495, taxable: true }]; const [lines, setLines] = useState<QuoteLine[]>(structuredClone(defaultLines)); const [discount, setDiscount] = useState(existing?.discount || 0); const [taxRate, setTaxRate] = useState(existing?.taxRate ?? 5); const [expires, setExpires] = useState(existing?.expires || "Oct 22, 2026"); const [duration, setDuration] = useState(existing?.duration || "1–2 days"); const [notes, setNotes] = useState(existing?.notes || "Final scope follows in-person inspection."); const [internal, setInternal] = useState(existing?.internalNotes || ""); const total = quoteTotal({ lines, discount, taxRate }); const update = (i: number, k: keyof QuoteLine, v: string | number | boolean) => setLines(ls => ls.map((l, n) => n === i ? { ...l, [k]: v } : l)); const save = (status: Quote["status"]) => { let id = existing?.id || uid("APEX-Q", state.quotes); mutate(s => { const old = s.quotes.find(q => q.id === existing?.id); if (old) {
    if (old.status === "Approved") {
        old.history.push({ version: old.version, status: "Approved", lines: structuredClone(old.lines), discount: old.discount, taxRate: old.taxRate, total: quoteTotal(old), created: now() });
        old.status = "Superseded";
        const revised: {
            id: string;
            requestId?: string;
            customerId: string;
            vehicleId: string;
            status: Quote["status"];
            version: number;
            lines: QuoteLine[];
            discount: number;
            taxRate: number;
            notes: string;
            internalNotes: string;
            expires: string;
            duration: string;
            history: QuoteSnapshot[];
        } = { id: `${old.id}-R${old.version + 1}`, requestId: old.requestId, customerId, vehicleId, status, version: old.version + 1, lines: structuredClone(lines), discount, taxRate, notes, internalNotes: internal, expires, duration, history: structuredClone(old.history) };
        id = revised.id;
        s.quotes.unshift(revised);
    }
    else {
        old.history.push({ version: old.version, status: old.status, lines: structuredClone(old.lines), discount: old.discount, taxRate: old.taxRate, total: quoteTotal(old), created: now() });
        old.version++;
        old.customerId = customerId;
        old.vehicleId = vehicleId;
        old.lines = structuredClone(lines);
        old.discount = discount;
        old.taxRate = taxRate;
        old.expires = expires;
        old.duration = duration;
        old.notes = notes;
        old.internalNotes = internal;
        old.status = status;
    }
}
else {
    s.quotes.unshift({ id, requestId: req?.id, customerId, vehicleId, status, version: 1, lines: structuredClone(lines), discount, taxRate, notes, internalNotes: internal, expires, duration, history: [] });
    if (req) {
        const r = s.requests.find(x => x.id === req.id)!;
        r.status = "Quote prepared";
    }
} s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Quotes", action: existing ? "Saved quote revision" : "Created quote", record: id, after: `${status} · ${money(total)}` }); }, status === "Sent" ? "Demo quote sent; no real message was sent." : "Quote draft saved."); close(); if (status === "Sent") {
    apexTourAction("quote-sent", { recordId: id });
    nav(`/quote/${id}`);
} }; return <><ModalHead title={existing ? `Edit ${existing.id}` : "Create itemized quote"} body="Pricing, approval, and revision history remain separate from the original request." close={close}/><div className="modal-body"><div className="form-grid"><label>Customer<select value={customerId} onChange={e => { setCustomerId(e.target.value); setVehicleId(state.vehicles.find(v => v.customerId === e.target.value)?.id || ""); }}>{state.customers.filter(c => !c.archived).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Vehicle<select value={vehicleId} onChange={e => setVehicleId(e.target.value)}>{state.vehicles.filter(v => v.customerId === customerId && !v.archived).map(v => <option key={v.id} value={v.id}>{vehicleName(state, v.id)}</option>)}</select></label><label>Expires<input value={expires} onChange={e => setExpires(e.target.value)}/></label><label>Estimated duration<input value={duration} onChange={e => setDuration(e.target.value)}/></label></div><div className="quote-editor-lines">{lines.map((l, i) => <div key={l.id}><select value={l.kind} onChange={e => update(i, "kind", e.target.value)}>{["Service", "Package", "Add-on", "Labor", "Material"].map(x => <option key={x}>{x}</option>)}</select><input aria-label="Line description" value={l.label} onChange={e => update(i, "label", e.target.value)}/><input aria-label="Quantity" type="number" min="1" value={l.qty} onChange={e => update(i, "qty", Number(e.target.value))}/><input aria-label="Unit price" type="number" min="0" value={l.unit} onChange={e => update(i, "unit", Number(e.target.value))}/><label className="check"><input type="checkbox" checked={l.taxable} onChange={e => update(i, "taxable", e.target.checked)}/>Tax</label><button aria-label="Remove line" onClick={() => setLines(lines.filter((_, n) => n !== i))}>×</button></div>)}</div><button className="sample-link" onClick={() => setLines([...lines, { id: `line-${Date.now()}`, kind: "Add-on", label: "Custom line", qty: 1, unit: 0, taxable: true }])}>+ Add line</button><div className="form-grid"><label>Authorized discount<input type="number" min="0" value={discount} onChange={e => setDiscount(Number(e.target.value))}/></label><label>Fictional tax example (%)<input type="number" min="0" step=".01" value={taxRate} onChange={e => setTaxRate(Number(e.target.value))}/></label><label>Customer notes<textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)}/></label><label>Internal notes<textarea rows={3} value={internal} onChange={e => setInternal(e.target.value)}/></label></div><div className="quote-total"><span>Illustrative total</span><b>{money(total)}</b></div></div><footer className="modal-actions"><button className="btn secondary" onClick={() => save("Draft")}>Save draft</button><button className="btn" onClick={() => save("Sent")}>Simulate send</button></footer></>; }
function MessageEditor({ modal, state, mutate, close }: {
    modal: NonNullable<ModalState>;
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    close: () => void;
}) { const cid = modal.customerId || state.customers[0].id; const [channel, setChannel] = useState<"Email" | "SMS">("Email"); const [template, setTemplate] = useState(Object.keys(templates)[0]); const [body, setBody] = useState(templates[template]); const choose = (x: string) => { setTemplate(x); setBody(templates[x]); }; const send = () => { mutate(s => { s.messages.unshift({ id: uid("MSG", s.messages), customerId: cid, recordType: modal.recordType || "Customer", recordId: modal.id || cid, channel, template, body, date: now(), actor: "Dana Ruiz" }); s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Communications", action: `Sent simulated ${channel}`, record: modal.id || cid, after: template }); }, "Communication added to the customer timeline; nothing was sent externally."); close(); }; return <><ModalHead title={`Contact ${customerName(state, cid)}`} body="This creates a connected history entry only. No email or SMS leaves the browser." close={close}/><div className="modal-body"><div className="form-grid"><label>Recipient<input value={`${customerName(state, cid)} · ${state.customers.find(c => c.id === cid)?.email}`} readOnly/></label><label>Channel<select value={channel} onChange={e => setChannel(e.target.value as "Email" | "SMS")}><option>Email</option><option>SMS</option></select></label><label>Message template<select value={template} onChange={e => choose(e.target.value)}>{Object.keys(templates).map(t => <option key={t}>{t}</option>)}</select></label><label>Related record<input value={`${modal.recordType || "Customer"} · ${modal.id || cid}`} readOnly/></label></div><label>Editable message<textarea rows={7} value={body} onChange={e => setBody(e.target.value)}/></label></div><footer className="modal-actions"><button className="btn secondary" onClick={close}>Cancel</button><button className="btn" onClick={send}>Simulate {channel} send</button></footer></>; }
function AppointmentEditor({ id, state, mutate, close }: {
    id?: string;
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    close: () => void;
}) { const old = state.appointments.find(a => a.id === id); const jobs = state.jobs.filter(j => !j.archived); const [jobId, setJobId] = useState(old?.jobId || jobs[0]?.id || ""); const job = state.jobs.find(j => j.id === jobId); const [technicianId, setTechnicianId] = useState(old?.technicianId || job?.technicianId || "tm-alex"); const [start, setStart] = useState(old?.start || "2026-10-10T09:00"); const [duration, setDuration] = useState(old?.duration || 180); const [location, setLocation] = useState(old?.location || "Studio drop-off"); const [status, setStatus] = useState(old?.status || "Confirmed"); const [notes, setNotes] = useState(old?.notes || ""); const startDate = new Date(start).getTime(); const conflict = state.appointments.find(a => a.id !== id && a.technicianId === technicianId && Math.abs(new Date(a.start).getTime() - startDate) < Math.max(a.duration, duration) * 60000); const save = (override = false) => { if (conflict && !override)
    return; mutate(s => { const j = s.jobs.find(x => x.id === jobId)!; if (old) {
    const a = s.appointments.find(x => x.id === old.id)!;
    Object.assign(a, { jobId, vehicleId: j.vehicleId, technicianId, start, duration, location, status, notes });
    j.appointmentId = a.id;
}
else {
    const aid = uid("APT", s.appointments);
    s.appointments.push({ id: aid, jobId, vehicleId: j.vehicleId, technicianId, start, duration, location, status, notes });
    j.appointmentId = aid;
} j.technicianId = technicianId; if (j.status === "Quote Approved")
    j.status = "Appointment Scheduled"; s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Scheduling", action: old ? "Updated appointment" : "Created appointment", record: old?.id || jobId, after: `${start} · ${technicianId}${override ? " · conflict override" : ""}` }); }, "Appointment saved and connected to the job."); close(); }; return <><ModalHead title={old ? `Edit ${old.id}` : "Create appointment"} body="The customer’s preferred time remains on the request; this confirms the operational schedule." close={close}/><div className="modal-body"><div className="form-grid"><label>Job<select value={jobId} onChange={e => setJobId(e.target.value)}>{jobs.map(j => <option key={j.id} value={j.id}>{j.id} · {vehicleName(state, j.vehicleId)}</option>)}</select></label><label>Technician<select value={technicianId} onChange={e => setTechnicianId(e.target.value)}>{state.team.filter(t => t.status === "Active" && t.role.includes("Technician")).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label><label>Start<input type="datetime-local" value={start} onChange={e => setStart(e.target.value)}/></label><label>Duration (minutes)<input type="number" min="30" step="30" value={duration} onChange={e => setDuration(Number(e.target.value))}/></label><label>Location<select value={location} onChange={e => setLocation(e.target.value)}><option>Studio drop-off</option><option>Mobile service</option><option>Pickup & return</option></select></label><label>Status<select value={status} onChange={e => setStatus(e.target.value)}><option>Pending</option><option>Confirmed</option><option>Checked in</option><option>Completed</option><option>Cancelled</option></select></label></div><label>Dispatch notes<textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)}/></label>{conflict && <div className="warning"><b>Scheduling conflict</b><p>{state.team.find(t => t.id === technicianId)?.name} already has {conflict.id} near this time. Choose another time or use an owner override.</p></div>}</div><footer className="modal-actions"><button className="btn secondary" onClick={close}>Cancel</button>{conflict ? <button className="btn" onClick={() => save(true)}>Owner override & save</button> : <button className="btn" onClick={() => save()}>Save appointment</button>}</footer></>; }
function AppointmentEditorV3({ id, state, mutate, close, select }: {
    id?: string;
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    close: () => void;
    select: (t: string, r?: string) => void;
}) { const old = state.appointments.find(a => a.id === id); const linkedJob = old && state.jobs.find(j => j.id === old.jobId); const [customerId, setCustomerId] = useState(old?.customerId || linkedJob?.customerId || state.customers[0]?.id || ""); const vehicles = state.vehicles.filter(v => v.customerId === customerId && !v.archived); const [vehicleId, setVehicleId] = useState(old?.vehicleId || vehicles[0]?.id || ""); const approved = state.quotes.filter(q => q.status === "Approved" && q.customerId === customerId && q.vehicleId === vehicleId && !q.archived); const [quoteId, setQuoteId] = useState(old?.quoteId || linkedJob?.quoteId || approved[0]?.id || ""); const quote = state.quotes.find(q => q.id === quoteId); const [serviceIds, setServiceIds] = useState<string[]>(old?.serviceIds || linkedJob?.serviceIds || []); const [technicianId, setTechnicianId] = useState(old?.technicianId || linkedJob?.technicianId || "tm-alex"); const [start, setStart] = useState(old?.start || "2026-10-10T09:00"); const [duration, setDuration] = useState(old?.duration || 180); const [location, setLocation] = useState(old?.location || "Studio drop-off"); const [status, setStatus] = useState(old?.status || "Confirmed"); const [notes, setNotes] = useState(old?.notes || ""); const conflict = appointmentConflict(state.appointments, { id, technicianId, start, duration }); const relationError = !state.vehicles.some(v => v.id === vehicleId && v.customerId === customerId) ? "Choose a vehicle owned by this customer." : !quoteId || !state.quotes.some(q => q.id === quoteId && q.status === "Approved" && q.customerId === customerId && q.vehicleId === vehicleId) ? "Choose an approved quote for this customer and vehicle." : duration < 30 ? "Duration must be at least 30 minutes." : !serviceIds.length ? "Choose at least one service." : ""; useEffect(() => { const nextVehicles = state.vehicles.filter(v => v.customerId === customerId && !v.archived); if (!nextVehicles.some(v => v.id === vehicleId)) {
    setVehicleId(nextVehicles[0]?.id || "");
    setQuoteId("");
    setServiceIds([]);
} }, [customerId]); useEffect(() => { const matches = state.quotes.filter(q => q.status === "Approved" && q.customerId === customerId && q.vehicleId === vehicleId && !q.archived); if (!matches.some(q => q.id === quoteId)) {
    setQuoteId(matches[0]?.id || "");
    const j = state.jobs.find(x => x.quoteId === matches[0]?.id);
    setServiceIds(j?.serviceIds || []);
} }, [vehicleId, customerId]); const chooseQuote = (value: string) => { setQuoteId(value); const job = state.jobs.find(j => j.quoteId === value); setServiceIds(job?.serviceIds || []); }; const save = (override = false) => { if (relationError || conflict && !override)
    return; mutate(s => { let job = s.jobs.find(j => j.quoteId === quoteId && !j.archived); if (!job) {
    const jid = uid("APEX-J", s.jobs);
    job = { id: jid, quoteId, customerId, vehicleId, technicianId, status: "Appointment Scheduled", serviceIds, checklist: serviceIds.map(x => ({ label: `${serviceName(s, x)} complete`, done: false })), notes: [], photos: [], statusHistory: [{ status: "Appointment Scheduled", time: now(), actor: "Dana Ruiz" }] };
    s.jobs.push(job);
} const action = old ? (old.start !== start ? "Rescheduled appointment" : status === "Cancelled" && old.status !== "Cancelled" ? "Cancelled appointment" : "Updated appointment") : "Created appointment"; const aid = old?.id || uid("APT", s.appointments); const record = { id: aid, jobId: job.id, customerId, vehicleId, quoteId, serviceIds, technicianId, start, duration, location, status, notes }; if (old)
    Object.assign(s.appointments.find(a => a.id === old.id)!, record);
else
    s.appointments.push(record); job.appointmentId = aid; job.technicianId = technicianId; if (job.status === "Quote Approved")
    job.status = "Appointment Scheduled"; s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Scheduling", action, record: aid, before: old ? `${old.start} · ${old.status}` : undefined, after: `${start} · ${status} · ${technicianId}${override ? " · owner conflict override" : ""}` }); }, "Appointment saved and connected to the customer, vehicle, quote, and job."); close(); }; return <><ModalHead title={old ? `${old.id} · appointment details` : "Create appointment"} body="Select the approved work first, then confirm the operational time. The customer’s preferred window remains on the original request." close={close}/>{old && linkedJob && <div className="appointment-connections"><button onClick={() => { close(); select("Jobs", linkedJob.id); }}>View job</button><button onClick={() => { close(); select("Customers & Vehicles", customerId); }}>View customer</button><button onClick={() => { close(); select("Quotes", quoteId); }}>View quote</button></div>}<div className="modal-body"><div className="form-grid"><label>Customer<select value={customerId} onChange={e => setCustomerId(e.target.value)}>{state.customers.filter(c => !c.archived).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Vehicle<select value={vehicleId} onChange={e => setVehicleId(e.target.value)}>{vehicles.map(v => <option key={v.id} value={v.id}>{vehicleName(state, v.id)}</option>)}</select></label><label>Approved quote<select value={quoteId} onChange={e => chooseQuote(e.target.value)}><option value="">Choose approved quote</option>{approved.map(q => <option key={q.id} value={q.id}>{q.id} · {money(quoteTotal(q))}</option>)}</select></label><label>Service<select multiple value={serviceIds} onChange={e => setServiceIds(Array.from(e.target.selectedOptions).map(o => o.value))}>{state.services.filter(s => s.published).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label><label>Technician<select value={technicianId} onChange={e => setTechnicianId(e.target.value)}>{state.team.filter(t => t.status === "Active" && t.role.includes("Technician")).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label><label>Date & start time<input type="datetime-local" value={start} onChange={e => setStart(e.target.value)}/></label><label>Duration (minutes)<input type="number" min="30" step="30" value={duration} onChange={e => setDuration(Number(e.target.value))}/></label><label>Service location<select value={location} onChange={e => setLocation(e.target.value)}><option>Studio drop-off</option><option>Mobile service</option><option>Pickup & return</option></select></label><label>Appointment status<select value={status} onChange={e => setStatus(e.target.value)}><option>Pending</option><option>Confirmed</option><option>Checked in</option><option>Completed</option><option>Cancelled</option></select></label></div><label>Dispatch notes<textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)}/></label>{relationError && <p className="error" role="alert">{relationError}</p>}{conflict && <div className="warning"><b>Technician conflict</b><p>{state.team.find(t => t.id === technicianId)?.name} is already assigned to {conflict.id} during this time. Choose another time or use the clearly recorded owner override.</p></div>}{quote && <p className="notice">Connected approved quote: {quote.id} · version {quote.version} · {money(quoteTotal(quote))}.</p>}</div><footer className="modal-actions"><button className="btn secondary" onClick={close}>Close</button>{old && status !== "Cancelled" && <button className="btn secondary" onClick={() => { setStatus("Cancelled"); }}>Mark cancelled</button>}{conflict ? <button className="btn" disabled={Boolean(relationError)} onClick={() => save(true)}>Override conflict & save</button> : <button className="btn" disabled={Boolean(relationError)} onClick={() => save()}>Save appointment</button>}</footer></>; }
function CustomerEditor({ state, mutate, close }: {
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    close: () => void;
}) { const [name, setName] = useState("Taylor Morgan"); const [email, setEmail] = useState("taylor@example.test"); const [phone, setPhone] = useState("(555) 014-2048"); const [year, setYear] = useState("2024"); const [make, setMake] = useState("Aster"); const [model, setModel] = useState("Nova"); const save = () => { mutate(s => { const duplicate = s.customers.find(c => c.email === email); const cid = duplicate?.id || uid("cus", s.customers); if (!duplicate)
    s.customers.push({ id: cid, name, email, phone, notes: "Created in this demo session." }); if (!s.vehicles.some(v => v.customerId === cid && v.year === year && v.make === make && v.model === model))
    s.vehicles.push({ id: uid("veh", s.vehicles), customerId: cid, year, make, model, color: "Graphite", details: "Added with customer record" }); s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Customers", action: duplicate ? "Linked vehicle to existing customer" : "Created customer and vehicle", record: cid }); }, "Customer and vehicle saved without duplicate customer records."); close(); }; return <><ModalHead title="Add customer & vehicle" body="One customer may own multiple vehicles; the email check prevents an obvious duplicate." close={close}/><div className="modal-body"><div className="form-grid"><label>Name<input value={name} onChange={e => setName(e.target.value)}/></label><label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)}/></label><label>Phone<input value={phone} onChange={e => setPhone(e.target.value)}/></label><span /><label>Vehicle year<input value={year} onChange={e => setYear(e.target.value)}/></label><label>Make<input value={make} onChange={e => setMake(e.target.value)}/></label><label>Model<input value={model} onChange={e => setModel(e.target.value)}/></label></div></div><footer className="modal-actions"><button className="btn secondary" onClick={close}>Cancel</button><button className="btn" onClick={save}>Save customer & vehicle</button></footer></>; }
function GalleryEditor({ id, state, mutate, close, canEdit, canPublish }: {
    id?: string;
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    close: () => void;
    canEdit: boolean;
    canPublish: boolean;
}) {
    const old = state.gallery.find(g => g.id === id);
    const starterBefore = old?.beforeImage || "/gallery-window-tint-before-v3.jpg";
    const starterAfter = old?.afterImage || old?.image || "/gallery-window-tint-after-v3.jpg";
    const [title, setTitle] = useState(old?.title || "New finish study");
    const [service, setService] = useState(old?.service || "Window Tint");
    const [vehicle, setVehicle] = useState(old?.vehicleType || "Sedan");
    const [description, setDescription] = useState(old?.description || "A fictional before-and-after result.");
    const [beforeImage, setBeforeImage] = useState(starterBefore);
    const [afterImage, setAfterImage] = useState(starterAfter);
    const [published, setPublished] = useState(old?.published ?? false);
    const [featured, setFeatured] = useState(old?.featured ?? false);
    const [error, setError] = useState("");
    const [progress, setProgress] = useState("");
    const uploadedBytes = state.gallery.filter(g => g.id !== old?.id).reduce((sum, g) => sum + (g.beforeImage?.startsWith("data:") ? g.beforeImage.length : 0) + (g.afterImage?.startsWith("data:") ? g.afterImage.length : 0), 0);
    const upload = async (side: "before" | "after", file?: File) => {
        if (!file) return;
        setError("");
        setProgress(`Optimizing ${side} photo…`);
        try {
            const photo = await optimizePhoto(file, side === "before" ? "Before service" : "Completed work");
            const other = side === "before" ? afterImage : beforeImage;
            const otherBytes = other.startsWith("data:") ? other.length : 0;
            if (uploadedBytes + otherBytes + photo.data.length > SESSION_PHOTO_BUDGET) throw new Error("These optimized gallery photos would exceed this browser session’s safe storage budget. Use smaller images or replace another uploaded pair.");
            if (side === "before") setBeforeImage(photo.data); else setAfterImage(photo.data);
            setProgress(`${side === "before" ? "Before" : "After"} photo optimized: ${Math.round((photo.originalBytes || 0) / 1024)} KB → ${Math.round((photo.optimizedBytes || 0) / 1024)} KB.`);
        }
        catch (e) { setError(e instanceof Error ? e.message : "That photo could not be prepared."); setProgress(""); }
    };
    const save = () => {
        if (!canEdit || !title.trim() || !beforeImage || !afterImage) { setError("Add a title plus both comparison photos before saving."); return; }
        mutate(s => {
            const beforeSummary = old ? `${old.service} · ${old.vehicleType} · ${old.published ? "Published" : "Hidden"}` : undefined;
            let record: GalleryProject;
            if (old) {
                record = s.gallery.find(g => g.id === old.id)!;
                Object.assign(record, { title: title.trim(), service, vehicleType: vehicle, description: description.trim(), image: afterImage, beforeImage, afterImage, published: canPublish ? published : old.published, featured, crop: 50 });
            }
            else {
                record = { id: uid("gal", s.gallery), title: title.trim(), service, vehicleType: vehicle, description: description.trim(), image: afterImage, beforeImage, afterImage, published: canPublish ? published : false, featured, archived: false, position: Math.max(0, ...s.gallery.map(g => g.position)) + 1, crop: 50 };
                s.gallery.push(record);
            }
            s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Gallery", action: old ? "Updated gallery example and photo pair" : "Created gallery example", record: record.id, before: beforeSummary, after: `${record.service} · ${record.vehicleType} · ${record.published ? "Published" : "Hidden"}` });
        }, published && canPublish ? "Gallery example saved and published." : "Gallery example saved as a hidden draft.");
        close();
    };
    const preview: GalleryProject = { id: "preview", title, service, vehicleType: vehicle, description, image: afterImage, beforeImage, afterImage, published, featured, archived: false, position: 0, crop: 50 };
    const accept = "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif";
    return <><ModalHead title={old ? `Edit ${old.title}` : "Add gallery example"} body="Add one before photo and one after photo, check the comparison, then choose whether it is ready for the public gallery." close={close}/><div className="modal-body gallery-editor gallery-editor-v4"><BAStage project={preview}/><div className="gallery-upload-grid"><section><div className="upload-preview"><img src={beforeImage} alt="Before photo preview"/><span>Before service</span></div><div className="upload-actions"><label className="btn secondary">Choose before photo<input type="file" accept={accept} disabled={!canEdit} onChange={e => upload("before", e.target.files?.[0])}/></label><label className="text-button">Use camera<input type="file" accept={accept} capture="environment" disabled={!canEdit} onChange={e => upload("before", e.target.files?.[0])}/></label></div></section><section><div className="upload-preview"><img src={afterImage} alt="After photo preview"/><span>Completed work</span></div><div className="upload-actions"><label className="btn secondary">Choose after photo<input type="file" accept={accept} disabled={!canEdit} onChange={e => upload("after", e.target.files?.[0])}/></label><label className="text-button">Use camera<input type="file" accept={accept} capture="environment" disabled={!canEdit} onChange={e => upload("after", e.target.files?.[0])}/></label></div></section></div><p className="upload-guidance">JPEG, PNG, WebP, or browser-decodable HEIC/HEIF · up to 15 MB per original · optimized before session storage.</p>{progress && <p className="upload-progress" role="status">{progress}</p>}{error && <p className="error" role="alert">{error}</p>}<div className="form-grid"><label>Title<input value={title} disabled={!canEdit} onChange={e => setTitle(e.target.value)}/></label><label>Service<select value={service} disabled={!canEdit} onChange={e => setService(e.target.value)}>{["Window Tint", "Interior Detailing", "Exterior Detailing", "Ceramic Coating", "Paint Correction", "Paint Protection Film", "Interior Restoration"].map(x => <option key={x}>{x}</option>)}</select></label><label>Vehicle type<select value={vehicle} disabled={!canEdit} onChange={e => setVehicle(e.target.value)}><option>Sedan</option><option>Coupe</option><option>SUV</option><option>Crossover</option><option>Classic Coupe</option></select></label><label>Description<textarea rows={3} value={description} disabled={!canEdit} onChange={e => setDescription(e.target.value)}/></label></div><div className="gallery-publish-controls"><label className="check"><input type="checkbox" checked={featured} disabled={!canEdit} onChange={e => setFeatured(e.target.checked)}/>Feature this example where gallery work appears</label><label className="check"><input type="checkbox" checked={published} disabled={!canPublish} onChange={e => setPublished(e.target.checked)}/>Publish on the public gallery</label></div><button className="sample-link" onClick={() => { setBeforeImage(starterBefore); setAfterImage(starterAfter); setError(""); setProgress("Original comparison restored in this editor."); }}>Restore this example’s original photos</button></div><footer className="modal-actions"><button className="btn secondary" onClick={close}>Cancel</button><button className="btn" disabled={!canEdit || !title.trim() || !beforeImage || !afterImage} onClick={save}>Save gallery example</button></footer></>;
}
function ServiceEditor({ id, state, mutate, close }: {
    id?: string;
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    close: () => void;
}) { const old = state.services.find(s => s.id === id); const [name, setName] = useState(old?.name || "New Service"); const [short, setShort] = useState(old?.short || "Owner-created service description."); const [price, setPrice] = useState(old?.price || "Custom quote"); const [mode, setMode] = useState<PriceMode>(old?.priceMode || "Quote required"); const [published, setPublished] = useState(old?.published || false); const save = () => { mutate(s => { if (old)
    Object.assign(s.services.find(x => x.id === old.id)!, { name, short, price, priceMode: mode, published });
else {
    s.services.push({ id: uid("svc", s.services), slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), name, short, overview: short, benefits: ["Owner-configured benefit", "Condition-led scope", "Documented result"], price, priceMode: mode, published, image: "/apex-hero.png", packages: [{ id: `pkg-${Date.now()}`, name: "Custom Package", price, features: ["Configured by owner", "Final scope after review"] }] });
} s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Services & Packages", action: old ? "Updated service" : "Created service", record: old?.id || name, after: published ? "Published" : "Hidden" }); }, "Service saved and connected to public selectors."); close(); }; return <><ModalHead title={old ? `Edit ${old.name}` : "Add a service"} body="Services are not permanently limited to the original catalog." close={close}/><div className="modal-body"><div className="form-grid"><label>Service name<input value={name} onChange={e => setName(e.target.value)}/></label><label>Pricing structure<select value={mode} onChange={e => setMode(e.target.value as PriceMode)}><option>Fixed</option><option>Starting at</option><option>Range</option><option>Quote required</option></select></label><label>Price display<input value={price} onChange={e => setPrice(e.target.value)}/></label><label className="check"><input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)}/>Publish on public site</label></div><label>Short description<textarea rows={4} value={short} onChange={e => setShort(e.target.value)}/></label></div><footer className="modal-actions"><button className="btn secondary" onClick={close}>Cancel</button><button className="btn" onClick={save}>Save service</button></footer></>; }
const rolePresets: Record<string, string[]> = { Manager: allAreas.filter(a => a !== "Demo Reset"), "Service Advisor": ["Today", "Requests", "Quotes", "Scheduling", "Customers", "Vehicles", "Jobs", "Invoices"], Technician: ["Today", "Jobs"], "Front Desk": ["Today", "Requests", "Scheduling", "Customers", "Vehicles"], "Website Editor": ["Services & Packages", "Gallery", "Website Content"], Custom: [] };
function PermissionEditor({ id, state, mutate, close }: {
    id: string;
    state: DemoState;
    mutate: (fn: (s: DemoState) => void, m?: string) => void;
    close: () => void;
}) { const member = state.team.find(t => t.id === id)!; const [role, setRole] = useState(member.role); const [status, setStatus] = useState(member.status); const [permissions, setPermissions] = useState<Permission[]>(structuredClone(member.permissions)); const actions = ["View", "Create", "Edit", "Send", "Approve", "Publish", "Archive", "Delete", "Manage"]; const has = (area: string, a: string) => permissions.some(p => p.area === area && p.actions.includes(a)); const toggle = (area: string, a: string) => setPermissions(p => { const next = structuredClone(p); let row = next.find(x => x.area === area); if (!row) {
    row = { area, actions: [] };
    next.push(row);
} if (a !== "View" && !row.actions.includes("View"))
    row.actions.push("View"); row.actions = row.actions.includes(a) ? row.actions.filter(x => x !== a) : [...row.actions, a]; if (a === "View" && !row.actions.includes("View"))
    row.actions = []; return next.filter(x => x.actions.length); }); const applyPreset = (r: string) => { setRole(r); const areas = rolePresets[r] || []; setPermissions(areas.map(area => ({ area, actions: r === "Technician" ? ["View", "Edit"] : r === "Website Editor" ? ["View", "Edit", "Publish"] : ["View", "Create", "Edit", "Send"] }))); }; const summary = permissions.length ? `${permissions.length} areas: ${permissions.map(p => p.area).slice(0, 4).join(", ")}${permissions.length > 4 ? "…" : ""}` : "No access"; const save = () => { mutate(s => { const t = s.team.find(x => x.id === id)!; const before = `${t.role} · ${t.status}`; t.role = role; t.status = status; t.permissions = permissions; s.audit.unshift({ id: uid("AUD", s.audit), time: now(), actor: "Dana Ruiz", workspace: "Team & Access", action: "Updated team permissions", record: t.name, before, after: `${role} · ${status} · ${summary}` }); }, "Team access updated. Preview mode now reflects these permissions."); close(); }; return <><ModalHead title={`Access for ${member.name}`} body="Choose a role preset, then tailor exact actions. Non-view actions automatically require view access." close={close}/><div className="modal-body"><div className="form-grid"><label>Role preset<select value={role} onChange={e => applyPreset(e.target.value)}>{["Manager", "Service Advisor", "Technician", "Front Desk", "Website Editor", "Custom"].map(r => <option key={r}>{r}</option>)}</select></label><label>Status<select value={status} onChange={e => setStatus(e.target.value as TeamMember["status"])}><option>Active</option><option>Pending</option><option>Revoked</option></select></label></div><div className="permission-summary"><b>Plain-language summary</b><p>{status !== "Active" ? `${member.name} cannot act while ${status.toLowerCase()}.` : summary}</p></div><div className="permission-matrix"><div className="permission-row header"><b>Workspace</b>{actions.map(a => <span key={a}>{a}</span>)}</div>{allAreas.map(area => <div className="permission-row" key={area}><b>{area}</b>{actions.map(a => <label key={a} title={`${a} ${area}`}><input type="checkbox" checked={has(area, a)} onChange={() => toggle(area, a)}/><span>{a}</span></label>)}</div>)}</div><button className="sample-link" onClick={() => applyPreset(member.role)}>Reset to saved role defaults</button></div><footer className="modal-actions"><button className="btn secondary" onClick={close}>Cancel</button><button className="btn" onClick={save}>Save access</button></footer></>; }
function ConfirmReset({ close, reset }: {
    close: () => void;
    reset: () => void;
}) { return <><ModalHead title="Reset this demo session?" body="The deployed project and public access stay unchanged. Only this browser’s temporary demo changes are removed." close={close}/><div className="modal-body"><div className="warning"><b>Original fictional records will be restored.</b><p>Session-created requests, messages, quotes, payments, content, uploads, permissions, and status changes will be cleared.</p></div></div><footer className="modal-actions"><button className="btn secondary" onClick={close}>Keep my session</button><button className="btn" onClick={() => { reset(); close(); }}>Reset Demo</button></footer></>; }
function NotFound({ nav }: {
    nav: (s: string) => void;
}) { return <main><section className="not-found"><p className="kicker blue">404 / OFF COURSE</p><h1>This route needs a correction.</h1><p>Return to the studio overview or begin a new demo estimate.</p><div className="actions"><A href="/" nav={nav} className="btn">Return home</A><A href="/estimate" nav={nav} className="btn secondary">Build estimate</A></div></section></main>; }
function Footer({ state, nav }: {
    state: DemoState;
    nav: (s: string) => void;
}) { return <footer><div className="footer-top"><Mark /><p>{state.cms.motto}</p><A href="/estimate" nav={nav} className="btn light">Build your estimate</A></div><div className="footer-grid"><div><small>STUDIO</small><p>{state.cms.contact}<br />{state.cms.hours}</p></div><div><small>EXPLORE</small><A href="/services" nav={nav}>Services</A><A href="/packages" nav={nav}>Packages</A><A href="/gallery" nav={nav}>Gallery</A></div><div><small>DEMONSTRATE</small><A href="/track" nav={nav}>Track a Job</A><A href="/admin" nav={nav}>Owner Command Center</A></div><div><small>DISCLOSURE</small><p>Fictional HITS-owned portfolio and sales demonstration. No real customer data or manufacturer affiliation.</p></div></div><div className="footer-bottom"><span>© 2026 APEX AUTO LAB · A Hands in the Smoke Demonstration</span><span>Built to show what connected business systems can do.</span></div></footer>; }
