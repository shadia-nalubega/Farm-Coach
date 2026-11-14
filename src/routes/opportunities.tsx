import { createFileRoute, Outlet } from '@tanstack/react-router';
export const Route=createFileRoute('/opportunities')({staticData:{sitemap:false},component:()=> <Outlet/>});