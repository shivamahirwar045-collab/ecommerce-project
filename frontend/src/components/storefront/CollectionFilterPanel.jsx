import React, { useState } from 'react';
import { ChevronDown, Check, RotateCcw } from 'lucide-react';

export const COLLECTION_PRICE_PRESETS = [
  { label: 'Under ₹999', min: '0', max: '999' },
  { label: '₹1,000 – ₹1,999', min: '1000', max: '1999' },
  { label: '₹2,000 – ₹3,499', min: '2000', max: '3499' },
  { label: '₹3,500 & Above', min: '3500', max: '' },
];

const FilterSection = ({ title, groupKey, badgeCount, openGroups, onToggleGroup, children }) => {
  const isOpen = !!openGroups[groupKey];
  return (
    <div className="border-b border-surface-border last:border-b-0">
      <button
        type="button"
        onClick={() => onToggleGroup(groupKey)}
        aria-expanded={isOpen}
        className="w-full py-3.5 px-1 flex items-center justify-between text-left cursor-pointer group"
      >
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slateText-main group-hover:text-brand-600 transition-colors">
            {title}
          </span>
          {badgeCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-brand-50 text-brand-700 text-[10px] font-bold border border-brand-200">
              {badgeCount}
            </span>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slateText-muted transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-brand-600' : ''
          }`}
        />
      </button>
      {isOpen && <div className="pb-4 pt-0.5 px-1">{children}</div>}
    </div>
  );
};

export const CollectionFilterPanel = ({
  filters,
  facets = {},
  onFilterChange,
  onToggleCategory,
  onToggleArrayFilter,
  onResetFilters,
  activeFiltersCount,
  showCategoryGroup = true,
}) => {
  const [openGroups, setOpenGroups] = useState({
    category: true,
    gender: true,
    availability: true,
    price: true,
    size: true,
    color: true,
    fabric: true,
    fit: false,
    brand: false,
    discount: false,
    rating: false,
  });

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const categoryList = facets.categories || [];
  const genderList = facets.genders || [];
  const sizeList = facets.sizes || [];
  const colorList = facets.colors || [];
  const fabricList = facets.fabrics || [];
  const fitList = facets.fits || [];
  const brandList = facets.brands || [];

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between pb-3 border-b border-surface-border">
        <div>
          <h3 className="font-serif text-lg font-medium text-slateText-main">Filters</h3>
          <p className="text-[11px] text-slateText-muted">
            {activeFiltersCount > 0 ? `${activeFiltersCount} active` : 'Refine selection'}
          </p>
        </div>
        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Clear all</span>
          </button>
        )}
      </div>

      {/* Category */}
      {showCategoryGroup && categoryList.length > 0 && (
        <FilterSection
          title="Category"
          groupKey="category"
          badgeCount={
            (filters.selectedCategories?.length || 0) + (filters.category !== 'All' ? 1 : 0)
          }
          openGroups={openGroups}
          onToggleGroup={toggleGroup}
        >
          <div className="space-y-1.5">
            {categoryList.map((cat) => {
              const checked =
                filters.selectedCategories?.includes(cat) || filters.category === cat;
              return (
                <label
                  key={cat}
                  className="flex items-center gap-2.5 text-xs text-slateText-main hover:text-brand-600 cursor-pointer py-0.5"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onToggleCategory
                        ? onToggleCategory(cat)
                        : onToggleArrayFilter('selectedCategories', cat)
                    }
                    className="w-3.5 h-3.5 accent-brand-600 rounded-none cursor-pointer"
                  />
                  <span className={checked ? 'font-semibold text-brand-700' : ''}>{cat}</span>
                </label>
              );
            })}
          </div>
        </FilterSection>
      )}

      {/* Gender */}
      {genderList.length > 0 && (
        <FilterSection
          title="Gender"
          groupKey="gender"
          badgeCount={filters.selectedGenders?.length || 0}
          openGroups={openGroups}
          onToggleGroup={toggleGroup}
        >
          <div className="flex flex-wrap gap-1.5">
            {genderList.map((g) => {
              const active = filters.selectedGenders?.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => onToggleArrayFilter('selectedGenders', g)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-white text-slateText-main border-surface-border hover:border-brand-300'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </FilterSection>
      )}

      {/* Availability */}
      <FilterSection
        title="Availability"
        groupKey="availability"
        badgeCount={filters.availability && filters.availability !== 'all' ? 1 : 0}
        openGroups={openGroups}
        onToggleGroup={toggleGroup}
      >
        <div className="space-y-1.5">
          {[
            { label: 'All Products', value: 'all' },
            { label: 'In Stock Only', value: 'inStock' },
            { label: 'Out of Stock', value: 'outOfStock' },
          ].map((opt) => {
            const checked = (filters.availability || 'all') === opt.value;
            return (
              <label
                key={opt.value}
                className="flex items-center gap-2.5 text-xs text-slateText-main hover:text-brand-600 cursor-pointer py-0.5"
              >
                <input
                  type="radio"
                  name="availability"
                  checked={checked}
                  onChange={() => onFilterChange('availability', opt.value)}
                  className="w-3.5 h-3.5 accent-brand-600 cursor-pointer"
                />
                <span className={checked ? 'font-semibold text-brand-700' : ''}>{opt.label}</span>
              </label>
            );
          })}
        </div>
      </FilterSection>

      {/* Price */}
      <FilterSection
        title="Price Range"
        groupKey="price"
        badgeCount={filters.priceMin || filters.priceMax ? 1 : 0}
        openGroups={openGroups}
        onToggleGroup={toggleGroup}
      >
        <div className="space-y-3">
          <div className="space-y-1.5">
            {COLLECTION_PRICE_PRESETS.map((preset) => {
              const selected = filters.priceMin === preset.min && filters.priceMax === preset.max;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    if (selected) {
                      onFilterChange('priceMin', '');
                      onFilterChange('priceMax', '');
                    } else {
                      onFilterChange('priceMin', preset.min);
                      onFilterChange('priceMax', preset.max);
                    }
                  }}
                  className={`w-full text-left px-2.5 py-1.5 text-xs border transition-colors cursor-pointer flex items-center justify-between ${
                    selected
                      ? 'bg-brand-50 border-brand-500 text-brand-700 font-semibold'
                      : 'bg-white border-surface-border text-slateText-main hover:border-brand-300'
                  }`}
                >
                  <span>{preset.label}</span>
                  {selected && <Check className="w-3.5 h-3.5 text-brand-600" />}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="block text-[10px] font-medium text-slateText-muted uppercase mb-1">
                Min ₹
              </label>
              <input
                type="number"
                min="0"
                placeholder={String(facets.priceBounds?.min ?? 0)}
                value={filters.priceMin}
                onChange={(e) => onFilterChange('priceMin', e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[#FCF9F6] border border-surface-border text-xs font-medium outline-none focus:bg-white focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-medium text-slateText-muted uppercase mb-1">
                Max ₹
              </label>
              <input
                type="number"
                min="0"
                placeholder={facets.priceBounds?.max ? String(facets.priceBounds.max) : 'Any'}
                value={filters.priceMax}
                onChange={(e) => onFilterChange('priceMax', e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[#FCF9F6] border border-surface-border text-xs font-medium outline-none focus:bg-white focus:border-brand-500"
              />
            </div>
          </div>
        </div>
      </FilterSection>

      {/* Size */}
      {sizeList.length > 0 && (
        <FilterSection
          title="Size"
          groupKey="size"
          badgeCount={filters.selectedSizes?.length || 0}
          openGroups={openGroups}
          onToggleGroup={toggleGroup}
        >
          <div className="grid grid-cols-3 gap-1.5">
            {sizeList.map((sz) => {
              const active = filters.selectedSizes?.includes(sz);
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onToggleArrayFilter('selectedSizes', sz)}
                  aria-pressed={active}
                  className={`py-1.5 px-2 text-[11px] font-medium border transition-all cursor-pointer truncate ${
                    active
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-white text-slateText-main border-surface-border hover:border-brand-400'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </FilterSection>
      )}

      {/* Color */}
      {colorList.length > 0 && (
        <FilterSection
          title="Color"
          groupKey="color"
          badgeCount={filters.selectedColors?.length || 0}
          openGroups={openGroups}
          onToggleGroup={toggleGroup}
        >
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {colorList.map((c) => {
              const active = filters.selectedColors?.includes(c.label);
              return (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => onToggleArrayFilter('selectedColors', c.label)}
                  aria-pressed={active}
                  className={`w-full px-2 py-1.5 text-xs flex items-center justify-between border transition-colors cursor-pointer ${
                    active
                      ? 'bg-brand-50 border-brand-500 text-brand-700 font-semibold'
                      : 'bg-white border-transparent hover:bg-[#FCF9F6] text-slateText-main'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-surface-border shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="truncate">{c.label}</span>
                  </span>
                  {active && <Check className="w-3.5 h-3.5 text-brand-600 shrink-0" />}
                </button>
              );
            })}
          </div>
        </FilterSection>
      )}

      {/* Fabric */}
      {fabricList.length > 0 && (
        <FilterSection
          title="Fabric"
          groupKey="fabric"
          badgeCount={filters.selectedFabrics?.length || 0}
          openGroups={openGroups}
          onToggleGroup={toggleGroup}
        >
          <div className="space-y-1.5">
            {fabricList.map((fab) => {
              const active = filters.selectedFabrics?.includes(fab);
              return (
                <label
                  key={fab}
                  className="flex items-center gap-2.5 text-xs text-slateText-main hover:text-brand-600 cursor-pointer py-0.5"
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => onToggleArrayFilter('selectedFabrics', fab)}
                    className="w-3.5 h-3.5 accent-brand-600 cursor-pointer"
                  />
                  <span className={active ? 'font-semibold text-brand-700' : ''}>{fab}</span>
                </label>
              );
            })}
          </div>
        </FilterSection>
      )}

      {/* Fit Type */}
      {fitList.length > 0 && (
        <FilterSection
          title="Fit Type"
          groupKey="fit"
          badgeCount={filters.selectedFits?.length || 0}
          openGroups={openGroups}
          onToggleGroup={toggleGroup}
        >
          <div className="flex flex-wrap gap-1.5">
            {fitList.map((ft) => {
              const active = filters.selectedFits?.includes(ft);
              return (
                <button
                  key={ft}
                  type="button"
                  onClick={() => onToggleArrayFilter('selectedFits', ft)}
                  aria-pressed={active}
                  className={`px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-white text-slateText-main border-surface-border hover:border-brand-300'
                  }`}
                >
                  {ft}
                </button>
              );
            })}
          </div>
        </FilterSection>
      )}

      {/* Brand */}
      {brandList.length > 0 && (
        <FilterSection
          title="Atelier House"
          groupKey="brand"
          badgeCount={filters.selectedBrands?.length || 0}
          openGroups={openGroups}
          onToggleGroup={toggleGroup}
        >
          <div className="space-y-1.5">
            {brandList.map((b) => {
              const active = filters.selectedBrands?.includes(b);
              return (
                <label
                  key={b}
                  className="flex items-center gap-2.5 text-xs text-slateText-main hover:text-brand-600 cursor-pointer py-0.5"
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => onToggleArrayFilter('selectedBrands', b)}
                    className="w-3.5 h-3.5 accent-brand-600 cursor-pointer"
                  />
                  <span className={active ? 'font-semibold text-brand-700' : ''}>{b}</span>
                </label>
              );
            })}
          </div>
        </FilterSection>
      )}

      {/* Discount */}
      <FilterSection
        title="Discount"
        groupKey="discount"
        badgeCount={filters.minDiscount ? 1 : 0}
        openGroups={openGroups}
        onToggleGroup={toggleGroup}
      >
        <div className="space-y-1.5">
          {[
            { label: '10% & above', val: '10' },
            { label: '20% & above', val: '20' },
            { label: '30% & above', val: '30' },
            { label: '50% & above', val: '50' },
          ].map((d) => {
            const active = filters.minDiscount === d.val;
            return (
              <button
                key={d.val}
                type="button"
                onClick={() => onFilterChange('minDiscount', active ? '' : d.val)}
                className={`w-full text-left px-2.5 py-1.5 text-xs border transition-colors cursor-pointer flex items-center justify-between ${
                  active
                    ? 'bg-brand-50 border-brand-500 text-brand-700 font-semibold'
                    : 'bg-white border-surface-border text-slateText-main hover:border-brand-300'
                }`}
              >
                <span>{d.label}</span>
                {active && <Check className="w-3.5 h-3.5 text-brand-600" />}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Rating */}
      <FilterSection
        title="Client Rating"
        groupKey="rating"
        badgeCount={filters.minRating ? 1 : 0}
        openGroups={openGroups}
        onToggleGroup={toggleGroup}
      >
        <div className="space-y-1.5">
          {[
            { label: '4.5★ & above', val: '4.5' },
            { label: '4.0★ & above', val: '4.0' },
          ].map((r) => {
            const active = filters.minRating === r.val;
            return (
              <button
                key={r.val}
                type="button"
                onClick={() => onFilterChange('minRating', active ? '' : r.val)}
                className={`w-full text-left px-2.5 py-1.5 text-xs border transition-colors cursor-pointer flex items-center justify-between ${
                  active
                    ? 'bg-brand-50 border-brand-500 text-brand-700 font-semibold'
                    : 'bg-white border-surface-border text-slateText-main hover:border-brand-300'
                }`}
              >
                <span>{r.label}</span>
                {active && <Check className="w-3.5 h-3.5 text-brand-600" />}
              </button>
            );
          })}
        </div>
      </FilterSection>
    </div>
  );
};

export default CollectionFilterPanel;
