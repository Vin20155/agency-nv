<?php

namespace Database\Seeders;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\Client;
use App\Models\ContactMessage;
use App\Models\DiscoveryBooking;
use App\Models\Portfolio;
use App\Models\PortfolioCategory;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\SocialLink;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::updateOrCreate(
            ['email' => env('ADMIN_DEFAULT_EMAIL', 'admin@agency.nv')],
            [
                'name' => 'Agency.nv Admin',
                'role' => 'admin',
                'password' => Hash::make(env('ADMIN_DEFAULT_PASSWORD', 'ChangeMeImmediately!')),
            ]
        );

        // Site settings
        $settings = [
            ['key' => 'site_name', 'value' => 'Agency.nv', 'group' => 'branding'],
            ['key' => 'tagline', 'value' => 'User-first, outcome-driven digital products.', 'group' => 'branding'],
            ['key' => 'hero_headline', 'value' => 'We build websites, apps, and platforms — user-first, outcome-driven.', 'group' => 'hero'],
            ['key' => 'hero_description', 'value' => 'From launch to scale, we bring experience-led strategy, lean tech, and just the right structure to get it live.', 'group' => 'hero'],
            ['key' => 'contact_email', 'value' => 'hello@agency.nv', 'group' => 'contact'],
            ['key' => 'contact_phone', 'value' => '+1 (415) 555-0194', 'group' => 'contact'],
            ['key' => 'address', 'value' => '548 Market St, Suite 400, San Francisco, CA', 'group' => 'contact'],
            ['key' => 'footer_description', 'value' => 'A modern digital agency partnering with ambitious startups and enterprises to design, engineer, and scale user-first digital products.', 'group' => 'footer'],
        ];
        foreach ($settings as $setting) {
            SiteSetting::updateOrCreate(['key' => $setting['key']], $setting);
        }

        // Social Links
        $socials = [
            ['platform' => 'LinkedIn', 'url' => 'https://linkedin.com', 'icon' => 'linkedin', 'sort_order' => 1],
            ['platform' => 'X / Twitter', 'url' => 'https://x.com', 'icon' => 'twitter', 'sort_order' => 2],
            ['platform' => 'GitHub', 'url' => 'https://github.com', 'icon' => 'github', 'sort_order' => 3],
            ['platform' => 'Dribbble', 'url' => 'https://dribbble.com', 'icon' => 'globe', 'sort_order' => 4],
        ];
        foreach ($socials as $social) {
            SocialLink::updateOrCreate(['platform' => $social['platform']], $social);
        }

        // Trusted Platform Brands
        $brands = [
            ['name' => 'Webflow', 'website_url' => 'https://webflow.com', 'sort_order' => 1],
            ['name' => 'WordPress', 'website_url' => 'https://wordpress.org', 'sort_order' => 2],
            ['name' => 'Umbraco', 'website_url' => 'https://umbraco.com', 'sort_order' => 3],
            ['name' => 'Laravel', 'website_url' => 'https://laravel.com', 'sort_order' => 4],
            ['name' => 'Shopify', 'website_url' => 'https://shopify.com', 'sort_order' => 5],
        ];
        foreach ($brands as $brand) {
            Client::updateOrCreate(['name' => $brand['name']], [...$brand, 'is_active' => true]);
        }

        // Services (6 core agency services)
        $services = [
            [
                'title' => 'Startups',
                'slug' => 'startups',
                'icon' => 'Rocket',
                'short_description' => 'We help startups move fast with rapid MVPs, low-code prototypes, and UX-first validation without heavy agency complexity.',
                'description' => "Our lean product squad embeds with founders to go from rough concept to investor-ready MVP in weeks, not quarters.\n\nWe prioritize core user journeys, scalable architecture, and measurable activation metrics so every sprint moves you closer to product-market fit.",
                'features' => ['MVP Development', 'Rapid Prototyping', 'Product Validation', 'Startup Consulting'],
                'deliverables' => ['Product Roadmap & Scope', 'Interactive Figma Prototype', 'Production-ready MVP', 'Analytics & Launch Checklist'],
                'is_featured' => true,
                'sort_order' => 1,
            ],
            [
                'title' => 'Web Development',
                'slug' => 'web-development',
                'icon' => 'Code2',
                'short_description' => 'Fast, accessible, and scalable websites and custom web applications engineered with React, Laravel, and modern cloud standards.',
                'description' => "Whether you need a high-converting marketing site, a headless commerce storefront, or a complex multi-tenant SaaS platform, we architect clean codebases built to perform.\n\nSecurity, SEO semantics, Core Web Vitals, and maintainable APIs are baked into every build from day one.",
                'features' => ['Business Websites', 'Corporate Websites', 'E-commerce Development', 'Custom Web Applications'],
                'deliverables' => ['Responsive Frontend & REST API', 'CMS / Admin Dashboard', 'Performance & SEO Audit', 'Deployment Documentation'],
                'is_featured' => true,
                'sort_order' => 2,
            ],
            [
                'title' => 'Mobile Applications',
                'slug' => 'mobile-applications',
                'icon' => 'Smartphone',
                'short_description' => 'Native-feel Android, iOS, and cross-platform mobile apps designed for retention, offline resilience, and effortless usability.',
                'description' => "From consumer marketplaces to field operations tools, our mobile team builds intuitive apps backed by rock-solid APIs.\n\nWe handle UX flows, state management, push notifications, app store submission prep, and post-launch telemetry.",
                'features' => ['Android Applications', 'iOS Applications', 'Cross-platform Development', 'API & Push Integration'],
                'deliverables' => ['iOS & Android Build Packages', 'Design System Components', 'Backend API Integration', 'App Store Release Support'],
                'is_featured' => false,
                'sort_order' => 3,
            ],
            [
                'title' => 'UI/UX Design',
                'slug' => 'ui-ux-design',
                'icon' => 'Palette',
                'short_description' => 'Research-backed interfaces, scalable design systems, and crisp visual identities that turn complex workflows into calm experiences.',
                'description' => "Great design removes friction and builds instant trust. We conduct stakeholder workshops, map critical user journeys, wireframe rapidly, and validate prototypes before writing a line of production code.\n\nEvery engagement concludes with a documented, developer-friendly design system in Figma.",
                'features' => ['User Research', 'Wireframing', 'Prototyping', 'Interface Design'],
                'deliverables' => ['UX Research Synthesis', 'Low & High-Fidelity Wireframes', 'Clickable Prototypes', 'Tokenized Design System'],
                'is_featured' => false,
                'sort_order' => 4,
            ],
            [
                'title' => 'Digital Transformation',
                'slug' => 'digital-transformation',
                'icon' => 'Workflow',
                'short_description' => 'Streamline legacy operations through workflow automation, clean system integrations, and pragmatic digital strategy.',
                'description' => "Disconnected spreadsheets and aging internal tools slow growing teams down. We audit your operational bottlenecks and implement reliable integrations between ERP, CRM, billing, and custom internal portals.\n\nThe result is fewer manual errors, real-time visibility, and teams freed up to focus on higher-value work.",
                'features' => ['Business Automation', 'System Integration', 'Digital Strategy', 'Legacy Modernization'],
                'deliverables' => ['Process Audit & Architecture Map', 'API & Webhook Integrations', 'Internal Operations Dashboard', 'Team Onboarding Guide'],
                'is_featured' => false,
                'sort_order' => 5,
            ],
            [
                'title' => 'Maintenance & Support',
                'slug' => 'maintenance-support',
                'icon' => 'ShieldCheck',
                'short_description' => 'Proactive monitoring, speed optimization, security patching, and dedicated engineering retainers to keep platforms thriving.',
                'description' => "Launch day is just the beginning. Our support retainers keep your digital products fast, secure, and continuously improving.\n\nWe monitor uptime, audit dependencies, tune database queries, and ship iterative enhancements on a predictable monthly cadence.",
                'features' => ['Website Maintenance', 'Performance Optimization', 'Technical Support', 'Security Updates'],
                'deliverables' => ['Monthly Health & Speed Reports', 'Priority Bug Resolution', 'Dependency & Security Patching', 'Iterative UX Improvements'],
                'is_featured' => false,
                'sort_order' => 6,
            ],
        ];
        foreach ($services as $service) {
            Service::updateOrCreate(['slug' => $service['slug']], [...$service, 'is_active' => true]);
        }

        // Portfolio Categories (eOcambo-style organized categories)
        $pCategories = [
            'ai-apps' => PortfolioCategory::updateOrCreate(['slug' => 'ai-apps'], ['name' => 'AI & Desktop Apps', 'description' => 'AI-powered tools and cross-platform desktop applications', 'sort_order' => 1]),
            'mobile-apps' => PortfolioCategory::updateOrCreate(['slug' => 'mobile-apps'], ['name' => 'Mobile Apps', 'description' => 'Flutter & Dart mobile experiences', 'sort_order' => 2]),
            'web-platforms' => PortfolioCategory::updateOrCreate(['slug' => 'web-platforms'], ['name' => 'Web Platforms', 'description' => 'Web apps, management UIs, and utilities', 'sort_order' => 3]),
            'enterprise' => PortfolioCategory::updateOrCreate(['slug' => 'enterprise'], ['name' => 'Enterprise Systems', 'description' => 'POS, inventory, and business operations systems', 'sort_order' => 4]),
            'backend-apis' => PortfolioCategory::updateOrCreate(['slug' => 'backend-apis'], ['name' => 'Backend & APIs', 'description' => 'REST APIs with Python & PHP', 'sort_order' => 5]),
            'networking' => PortfolioCategory::updateOrCreate(['slug' => 'networking'], ['name' => 'Networking', 'description' => 'Cisco Packet Tracer topologies and routing labs', 'sort_order' => 6]),
        ];

        // Remove old sample projects so only real GitHub projects remain
        $realSlugs = [
            'dubstudio-ai',
            'sale-management-system',
            'product-managements',
            'pos-php',
            'ecommerce-api-python',
            'video-compressor',
            'employee-api',
            'convertor',
            'ospf-router-lab-cisco',
        ];
        Portfolio::query()->whereNotIn('slug', $realSlugs)->delete();

        // Real GitHub Portfolio Projects — Ngam Vin (https://github.com/Vin20155)
        $portfolios = [
            [
                'category_id' => $pCategories['ai-apps']->id,
                'title' => 'DubStudio AI (KhmerDub AI)',
                'slug' => 'dubstudio-ai',
                'industry' => 'AI & Media Tech',
                'client_name' => 'Ngam Vin — Open Source',
                'summary' => 'An AI-powered dubbing and subtitle studio with a Python backend, dedicated frontend, and Windows packaging via PyInstaller.',
                'description' => 'Full-stack AI video dubbing and subtitle studio structured with separate backend and frontend modules, environment configuration, automated tests, and Windows desktop build scripts (KhmerDubAI.spec / build_exe.ps1).',
                'challenge' => 'Creating an accessible, end-to-end dubbing and subtitle workflow that runs smoothly on local desktop hardware.',
                'solution' => 'Separated the AI processing backend from the interactive frontend UI and bundled Windows distribution scripts for one-click launch.',
                'results' => 'Complete multi-component repository with backend, frontend, test scripts, deployment configs, and desktop build pipeline.',
                'technologies' => ['Python', 'AI / TTS', 'Frontend UI', 'PyInstaller', 'PowerShell'],
                'thumbnail' => 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
                'live_url' => 'https://github.com/Vin20155/dubstudio-ai',
                'is_featured' => true,
                'completed_at' => '2026-12-01',
                'sort_order' => 1,
            ],
            [
                'category_id' => $pCategories['mobile-apps']->id,
                'title' => 'Sale Management System',
                'slug' => 'sale-management-system',
                'industry' => 'Retail & Sales',
                'client_name' => 'Ngam Vin — Open Source',
                'summary' => 'A Dart/Flutter mobile sales management application paired with a dedicated backend service for tracking products and transactions.',
                'description' => 'Organized as a clean monorepo containing `my_app` (Dart/Flutter client) and `backend` (API service) for managing sales workflows on mobile devices.',
                'challenge' => 'Keeping mobile sales operations fast, structured, and cleanly decoupled from server-side business logic.',
                'solution' => 'Built separate mobile client and backend directories for independent iteration, testing, and deployment.',
                'results' => 'Active full-stack mobile sales management codebase hosted publicly on GitHub.',
                'technologies' => ['Dart', 'Flutter', 'REST API', 'Backend'],
                'thumbnail' => 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80',
                'live_url' => 'https://github.com/Vin20155/sale-management-system',
                'is_featured' => true,
                'completed_at' => '2026-12-15',
                'sort_order' => 2,
            ],
            [
                'category_id' => $pCategories['enterprise']->id,
                'title' => 'POS-PHP Point of Sale System',
                'slug' => 'pos-php',
                'industry' => 'Retail & F&B',
                'client_name' => 'Ngam Vin — Open Source',
                'summary' => 'A complete PHP & MySQL Point of Sale web system featuring MVC structure, AJAX interactions, reporting, and database backup files.',
                'description' => 'Structured PHP MVC application with `controllers`, `models`, `views`, `ajax` endpoints, Composer dependencies, and bundled SQL schema inside `DATABASE FILE`.',
                'challenge' => 'Delivering responsive cart, invoicing, and inventory updates in a lightweight PHP stack suitable for local retail deployments.',
                'solution' => 'Implemented modular MVC directories with asynchronous AJAX handlers and structured MySQL database tables.',
                'results' => 'Production-style POS codebase ready for local Laragon/XAMPP deployment and retail customization.',
                'technologies' => ['PHP', 'MySQL', 'AJAX', 'MVC', 'Composer'],
                'thumbnail' => 'https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?auto=format&fit=crop&w=1200&q=80',
                'live_url' => 'https://github.com/Vin20155/POS-PHP',
                'is_featured' => true,
                'completed_at' => '2026-10-10',
                'sort_order' => 3,
            ],
            [
                'category_id' => $pCategories['web-platforms']->id,
                'title' => 'Product Management System',
                'slug' => 'product-managements',
                'industry' => 'Inventory & ERP',
                'client_name' => 'Ngam Vin — Open Source',
                'summary' => 'A C# / .NET solution with Blazor Razor UI, entity layer, and modular architecture for managing product catalogs.',
                'description' => 'Multi-project Visual Studio solution (`ProductManagements.sln`) separating `Entities`, `ProductManagement` core logic, and `ProductManagementUI` built with Razor components.',
                'challenge' => 'Maintaining clean separation between domain entities, business services, and the web user interface.',
                'solution' => 'Organized the solution into dedicated .NET class libraries and Razor UI components.',
                'results' => 'Clean, maintainable C#/.NET product management architecture ready to extend with persistent storage.',
                'technologies' => ['C#', '.NET', 'Razor / Blazor', 'Visual Studio'],
                'thumbnail' => 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
                'live_url' => 'https://github.com/Vin20155/ProductManagements',
                'is_featured' => true,
                'completed_at' => '2026-11-01',
                'sort_order' => 4,
            ],
            [
                'category_id' => $pCategories['backend-apis']->id,
                'title' => 'E-commerce REST API (Python)',
                'slug' => 'ecommerce-api-python',
                'industry' => 'E-commerce',
                'client_name' => 'Ngam Vin — Open Source',
                'summary' => 'A clean Python REST API for e-commerce workflows with modular authentication, database session management, models, and schemas.',
                'description' => 'Structured backend API containing `main.py`, `auth.py`, `database.py`, `models.py`, and `schemas.py` for clean request validation and data modeling.',
                'challenge' => 'Structuring secure auth and schema validation cleanly inside a lightweight Python API service.',
                'solution' => 'Separated routing, authentication, ORM models, and Pydantic-style schemas into focused modules.',
                'results' => 'Reusable e-commerce backend foundation ready to pair with any React or mobile storefront.',
                'technologies' => ['Python', 'REST API', 'Auth', 'SQL Models'],
                'thumbnail' => 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
                'live_url' => 'https://github.com/Vin20155/ecommerce-api-python',
                'is_featured' => true,
                'completed_at' => '2026-09-18',
                'sort_order' => 5,
            ],
            [
                'category_id' => $pCategories['web-platforms']->id,
                'title' => 'Video Compressor Web App',
                'slug' => 'video-compressor',
                'industry' => 'Media Tools',
                'client_name' => 'Ngam Vin — Open Source',
                'summary' => 'A web-based video compression tool featuring a Python web server, background task processing, HTML templates, and Docker support.',
                'description' => 'Combines `app.py`, `tasks.py` for async compression jobs, `templates`/`static` frontend assets, and deployment configuration (`Dockerfile`, `packages.txt`).',
                'challenge' => 'Handling heavy media compression without blocking the user-facing web request lifecycle.',
                'solution' => 'Offloaded compression work to background tasks (`tasks.py`) with clean status handling.',
                'results' => 'Container-ready media compression web app deployable to modern cloud hosts.',
                'technologies' => ['Python', 'HTML/CSS', 'Background Tasks', 'Docker'],
                'thumbnail' => 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80',
                'live_url' => 'https://github.com/Vin20155/video-compressor',
                'is_featured' => true,
                'completed_at' => '2026-11-12',
                'sort_order' => 6,
            ],
            [
                'category_id' => $pCategories['backend-apis']->id,
                'title' => 'Employee Management API',
                'slug' => 'employee-api',
                'industry' => 'HR & Operations',
                'client_name' => 'Ngam Vin — Open Source',
                'summary' => 'A lightweight PHP & MySQL REST API for managing employee records with structured config, models, API routes, and SQL schema.',
                'description' => 'Includes dedicated `api`, `config`, `models` folders, `schema.sql` setup script, and database connection test utility.',
                'challenge' => 'Building a straightforward, dependency-free CRUD API for HR and staff management.',
                'solution' => 'Used clean PHP model/endpoint separation paired with a reusable SQL schema script.',
                'results' => 'Fast-loading employee REST API easy to integrate with web or mobile admin dashboards.',
                'technologies' => ['PHP', 'MySQL', 'REST API', 'SQL'],
                'thumbnail' => 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
                'live_url' => 'https://github.com/Vin20155/employee-api',
                'is_featured' => false,
                'completed_at' => '2026-08-22',
                'sort_order' => 7,
            ],
            [
                'category_id' => $pCategories['ai-apps']->id,
                'title' => 'Convertor Utility App',
                'slug' => 'convertor',
                'industry' => 'Productivity',
                'client_name' => 'Ngam Vin — Open Source',
                'summary' => 'A C# / .NET utility application built in Visual Studio for fast desktop conversion workflows.',
                'description' => 'Structured Visual Studio solution (`Convertor.sln`) containing the core `Convertor` C# application project.',
                'challenge' => 'Providing a simple, reliable desktop converter without bloat or online dependency.',
                'solution' => 'Engineered as a focused native C# solution for instant local execution.',
                'results' => 'Lightweight desktop utility project published on GitHub.',
                'technologies' => ['C#', '.NET', 'Visual Studio'],
                'thumbnail' => 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
                'live_url' => 'https://github.com/Vin20155/Convertor',
                'is_featured' => false,
                'completed_at' => '2026-12-08',
                'sort_order' => 8,
            ],
            [
                'category_id' => $pCategories['networking']->id,
                'title' => 'OSPF Router Lab (Cisco)',
                'slug' => 'ospf-router-lab-cisco',
                'industry' => 'IT Infrastructure',
                'client_name' => 'Ngam Vin — Networking Lab',
                'summary' => 'Complete Cisco Packet Tracer OSPF network configuration, topology diagrams, and technical documentation.',
                'description' => 'Includes organized `Configurations`, `Packet-Tracer` lab files, `Topology` assets, and detailed documentation for multi-router OSPF routing.',
                'challenge' => 'Documenting and reproducing dynamic OSPF routing across multiple routers and subnets cleanly.',
                'solution' => 'Structured the lab into separate topology, Packet Tracer file, and CLI configuration directories.',
                'results' => 'Clear, reproducible networking reference lab for studying and demonstrating OSPF.',
                'technologies' => ['Cisco Packet Tracer', 'OSPF', 'Routing', 'Topology'],
                'thumbnail' => 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
                'live_url' => 'https://github.com/Vin20155/ospf-router-lab-cisco',
                'is_featured' => false,
                'completed_at' => '2026-11-28',
                'sort_order' => 9,
            ],
        ];
        foreach ($portfolios as $portfolio) {
            Portfolio::updateOrCreate(['slug' => $portfolio['slug']], [...$portfolio, 'is_published' => true]);
        }

        // Blog Categories
        $bCategories = [
            'strategy' => BlogCategory::updateOrCreate(['slug' => 'strategy'], ['name' => 'Product Strategy', 'description' => 'Insights on MVPs, validation, and scaling']),
            'design' => BlogCategory::updateOrCreate(['slug' => 'design'], ['name' => 'UI/UX Design', 'description' => 'Design systems, typography, and usability']),
            'engineering' => BlogCategory::updateOrCreate(['slug' => 'engineering'], ['name' => 'Engineering', 'description' => 'Modern React, Laravel, and API architecture']),
        ];

        // Blog Posts
        $posts = [
            [
                'category_id' => $bCategories['strategy']->id,
                'author_id' => $admin->id,
                'title' => 'How to Scope an MVP That Launches in 6 Weeks',
                'slug' => 'how-to-scope-an-mvp-that-launches-in-6-weeks',
                'excerpt' => 'A practical framework for separating core validation features from nice-to-haves so your first release ships on time.',
                'content' => "Shipping a minimum viable product shouldn't mean shipping a broken product. The secret is ruthless focus on the single problem your earliest adopters care most about.\n\nStart by mapping the critical path from sign-up to first value moment. Every screen, database column, and integration that doesn't support that path belongs in your Version 2 backlog.\n\nAt Agency.nv, we break MVP engagements into three tight cycles: Discovery & Prototyping (Week 1), Core Architecture & Build (Weeks 2–4), and QA, Telemetry & Launch (Weeks 5–6). Teams leave with a real product generating real user feedback instead of a bloated deck of assumptions.",
                'featured_image' => 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
                'published_at' => now()->subDays(6),
                'read_time' => 5,
            ],
            [
                'category_id' => $bCategories['design']->id,
                'author_id' => $admin->id,
                'title' => 'Why Calm Interfaces Convert Better Than Noisy Landing Pages',
                'slug' => 'why-calm-interfaces-convert-better',
                'excerpt' => 'Whitespace, crisp hierarchy, and intentional motion guide visitors toward action faster than visual clutter.',
                'content' => "Modern buyers scan before they read. When every card shouts with neon gradients and competing badges, nothing stands out—and trust erodes.\n\nA calm visual system pairs generous whitespace with decisive typography and a single confident accent color. By letting your value proposition breathe, visitors grasp what you build in under three seconds.\n\nSubtle motion reinforces orientation—revealing sections smoothly as users scroll and confirming interactions with tactile precision.",
                'featured_image' => 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80',
                'published_at' => now()->subDays(18),
                'read_time' => 4,
            ],
            [
                'category_id' => $bCategories['engineering']->id,
                'author_id' => $admin->id,
                'title' => 'Structuring a Decoupled React + Laravel 12 API Architecture',
                'slug' => 'structuring-decoupled-react-laravel-12-api',
                'excerpt' => 'Best practices for CORS, Sanctum bearer tokens, validation layers, and clean resource serialization.',
                'content' => "Pairing a React Vite frontend with a Laravel 12 REST API gives teams the best of both worlds: rapid interactive UI engineering alongside Laravel's expressive Eloquent ORM, validation, and authentication ecosystem.\n\nKeep your frontend and backend cleanly separated into dedicated directories. Use Sanctum personal access tokens for admin SPA routes, protect administrative endpoints with explicit role middleware, and validate every incoming payload strictly on the server.\n\nWith consistent JSON response shapes and Vite dev proxying, local iteration stays fast and production deployments remain predictable.",
                'featured_image' => 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
                'published_at' => now()->subDays(32),
                'read_time' => 6,
            ],
        ];
        foreach ($posts as $post) {
            BlogPost::updateOrCreate(['slug' => $post['slug']], [...$post, 'is_published' => true]);
        }

        // Testimonials (explicitly marked as sample content)
        $testimonials = [
            [
                'client_name' => 'Elena Carter',
                'role' => 'VP of Product',
                'company' => 'Vela Goods (Sample)',
                'avatar' => 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
                'quote' => 'Agency.nv turned our complex storefront redesign into a calm, high-speed experience. Their team communicated clearly every week and hit every milestone.',
                'rating' => 5,
                'is_sample' => true,
                'is_featured' => true,
                'sort_order' => 1,
            ],
            [
                'client_name' => 'Daniel Park',
                'role' => 'Founder & CEO',
                'company' => 'MetricDeck (Sample)',
                'avatar' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
                'quote' => 'From interactive wireframes to our Laravel API and React dashboard, they moved like an embedded founding team without unnecessary agency overhead.',
                'rating' => 5,
                'is_sample' => true,
                'is_featured' => true,
                'sort_order' => 2,
            ],
            [
                'client_name' => 'Sofia Morales',
                'role' => 'Operations Director',
                'company' => 'OpsFlow Inc. (Sample)',
                'avatar' => 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
                'quote' => 'Our internal portal finally feels intuitive. Reporting that used to take days now happens in seconds with zero spreadsheet headaches.',
                'rating' => 5,
                'is_sample' => true,
                'is_featured' => true,
                'sort_order' => 3,
            ],
        ];
        foreach ($testimonials as $item) {
            Testimonial::updateOrCreate(['client_name' => $item['client_name']], $item);
        }

        // Sample Contact Messages
        if (ContactMessage::query()->count() === 0) {
            ContactMessage::create([
                'full_name' => 'Marcus Lee',
                'email' => 'marcus@example.com',
                'phone' => '+1 (415) 555-0122',
                'subject' => 'Custom SaaS Dashboard Inquiry',
                'message' => 'We are exploring a redesign of our customer analytics dashboard and would love to discuss timeline and budget.',
                'status' => 'new',
            ]);
            ContactMessage::create([
                'full_name' => 'Hannah Brooks',
                'email' => 'hannah@example.com',
                'phone' => '+1 (212) 555-0188',
                'subject' => 'Corporate Website Refresh',
                'message' => 'Looking for a modern React + Laravel website with an easy-to-use admin panel for our marketing team.',
                'status' => 'read',
                'read_at' => now()->subDays(2),
            ]);
        }

        // Sample Discovery Bookings
        if (DiscoveryBooking::query()->count() === 0) {
            DiscoveryBooking::create([
                'full_name' => 'Liam Chen',
                'email' => 'liam@startupexample.io',
                'company_name' => 'LaunchPad Labs',
                'project_type' => 'Startup MVP',
                'preferred_date' => now()->addDays(5)->toDateString(),
                'preferred_time' => '10:00 AM',
                'project_description' => 'We want to validate a B2B workflow tool with a clean MVP over the next 6 to 8 weeks.',
                'status' => 'pending',
            ]);
            DiscoveryBooking::create([
                'full_name' => 'Claire Bennett',
                'email' => 'claire@retail-example.com',
                'company_name' => 'Studio Bennett',
                'project_type' => 'E-commerce Platform',
                'preferred_date' => now()->addDays(8)->toDateString(),
                'preferred_time' => '02:00 PM',
                'project_description' => 'Migrating our boutique catalog to a faster headless storefront with custom checkout.',
                'status' => 'approved',
            ]);
        }
    }
}
