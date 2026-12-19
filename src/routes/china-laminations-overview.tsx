import { createFileRoute } from '@tanstack/react-router';
import { filterSchema } from '@/lib/exports/filters';
import { pageHead } from '@/lib/goes/meta';
import { ChinaLaminationsOverview } from '@/components/exports/ChinaLaminationsOverview';
import { preloadExportPage } from '@/components/exports/data';
export const Route=createFileRoute('/china-laminations-overview')({
 validateSearch:(search)=>filterSchema.parse(search),
 loaderDeps:({search})=>search,
 loader:({context,deps})=>preloadExportPage(context.queryClient,deps,'CN','laminations'),
 head:()=>pageHead('China Laminations & Cores Export Overview','Official export volumes, weighted USD unit values, worldwide destinations and monthly comparisons copied from Go Steel Export Compass.'),
 component:ChinaLaminationsOverview,
});
