import { PropertySearch } from '@/components/search/PropertySearch'

export const metadata = { title: 'Search — Property Project' }

export default function SearchPage() {
  return (
    <div className="h-full flex flex-col">
      <PropertySearch />
    </div>
  )
}
