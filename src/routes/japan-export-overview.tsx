import { createFileRoute } from '@tanstack/react-router';
import { filterSchema } from '@/lib/exports/filters';
import { pageHead } from '@/lib/goes/meta';
import { JapanOverview } from '@/components/exports/JapanOverview';
import { preloadExportPage } from '@/components/exports/data';
export const Route=createFileRoute('/japan-export-overview')({
 validateSearch:(search)=>filterSchema.parse(search),
 loaderDeps:({search})=>search,
 loader:({context,deps})=>preloadExportPage(context.queryClient,deps,'JP','goes'),
 head:()=>pageHead('Japan Export Overview','Official export volumes, weighted USD unit values, worldwide destinations and monthly comparisons copied from Go Steel Export Compass.'),
 component:JapanOverview,
});
