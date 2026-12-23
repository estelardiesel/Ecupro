# ECUPRO Technologies

Initial static website scaffold for Cloudflare Pages.

## Current scope
- Portuguese institutional landing page
- Responsive dark interface with fluorescent violet accents
- ECU Reader, Programmer and Diagnostics product-category presentation
- Quote-first commercial flow via WhatsApp; no cart or checkout
- Cloudflare Pages-compatible static structure

## Before publishing
1. Set WHATSAPP_NUMBER in assets/js/main.js (country code + area code + number, digits only).
2. Replace conceptual product descriptions with validated specifications and compatibility.
3. Add final logo, legal pages, privacy policy, terms and contact information.
4. Connect this repository to Cloudflare Pages.

## Cloudflare Pages configuration
- Framework preset: None
- Build command: leave empty
- Build output directory: /
- Production branch: main

## Planned architecture
Website, customer portal, admin dashboard, secure licensing API, protected downloads and Windows client integration.

## Not implemented yet
Authentication, customer database, licensing activation, protected downloads, payment and admin backend. These require secure server-side implementation and are not simulated in the frontend.
