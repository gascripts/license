import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Check, Sparkles, Flame, Snowflake, Coffee, AlertCircle } from 'lucide-react';
import { SIZES as FALLBACK_SIZES, SWEETNESS_LEVELS as FALLBACK_SWEETNESS, ICE_LEVELS as FALLBACK_ICE, TOPPINGS as FALLBACK_TOPPINGS, SERVING_TYPES } from '../data/menu';
import DrinkCupIcon from './DrinkCupIcon';
import { sound } from '../utils/audio';
import { useApp } from '../context/AppContext';
import { getBadgeEffect } from '../utils/badgeEffects';
import { getMenuItemName, getBadgeName } from '../utils/i18n';

export default function DrinkCustomizerModal({ drink, isOpen, onClose, onAddToCart }) {
  if (!isOpen || !drink) return null;

  const {
    language = 'th',
    t = (k) => k,
    customSizes = FALLBACK_SIZES,
    customSweetness = FALLBACK_SWEETNESS,
    customIceLevels = FALLBACK_ICE,
    customToppings = FALLBACK_TOPPINGS
  } = useApp() || {};

  const activeSizes = customSizes && customSizes.length > 0 ? customSizes : FALLBACK_SIZES;
  const activeSweetness = customSweetness && customSweetness.length > 0 ? customSweetness : FALLBACK_SWEETNESS;
  const activeIce = customIceLevels && customIceLevels.length > 0 ? customIceLevels : FALLBACK_ICE;
  const activeToppings = customToppings && customToppings.length > 0 ? customToppings : FALLBACK_TOPPINGS;

  // 1. Serving Types: ร้อน | เย็น | ปั่น | อื่นๆ
  const allowedServingTypes = Array.isArray(drink.servingTypes) && drink.servingTypes.length > 0
    ? drink.servingTypes
    : (drink.category === 'bakery' || drink.category === 'dessert' || drink.category === 'snack' ? ['other'] : ['hot', 'iced', 'frappe']);

  const initialServingType = (drink.defaultServingType && allowedServingTypes.includes(drink.defaultServingType))
    ? drink.defaultServingType
    : (allowedServingTypes.includes('iced') ? 'iced' : allowedServingTypes[0] || 'iced');

  const [servingType, setServingType] = useState(initialServingType);

  // 2. Options Visibility
  const showServing = allowedServingTypes.length > 0 && !(allowedServingTypes.length === 1 && allowedServingTypes[0] === 'other');
  const showSizes = drink.allowSizes !== false && drink.sizeOption !== 'none' && activeSizes.length > 0;
  const showSweetness = drink.allowSweetness !== false && drink.sweetnessOption !== 'none' && activeSweetness.length > 0;
  
  // "ถ้าเลือกเย็นค่อยมีระดับน้ำแข็ง"
  const showIce = drink.allowIce !== false && servingType === 'iced' && activeIce.length > 0;

  // Filtered Toppings based on drink settings (ยืดหยุ่น: บางเมนูเลือกได้ 2-3 อย่าง)
  const availableToppings = (drink.toppingsOption === 'custom' && Array.isArray(drink.allowedToppingIds))
    ? activeToppings.filter((top) => drink.allowedToppingIds.includes(top.id))
    : (drink.toppingsOption === 'none' || drink.allowToppings === false ? [] : activeToppings);

  const showToppings = availableToppings.length > 0;

  const [size, setSize] = useState(drink.defaultSize || activeSizes[0]?.id || 'M');
  const [sweetness, setSweetness] = useState(drink.defaultSweetness ?? activeSweetness[activeSweetness.length > 3 ? 3 : 0]?.id ?? 100);
  const [ice, setIce] = useState(drink.defaultIce || activeIce[0]?.id || 'normal');
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  // Reset or initialize when drink changes
  useEffect(() => {
    const nextServing = (drink.defaultServingType && allowedServingTypes.includes(drink.defaultServingType))
      ? drink.defaultServingType
      : (allowedServingTypes.includes('iced') ? 'iced' : allowedServingTypes[0] || 'iced');
    setServingType(nextServing);
    setSize(drink.defaultSize || activeSizes[0]?.id || 'M');
    setSweetness(drink.defaultSweetness ?? activeSweetness[activeSweetness.length > 3 ? 3 : 0]?.id ?? 100);
    setIce(drink.defaultIce || activeIce[0]?.id || 'normal');
    setSelectedToppings(showToppings && drink.category === 'milktea' ? ['boba'] : []);
    setQuantity(1);
    setNote('');
  }, [drink]);

  // Keyboard shortcut: Escape to close, Enter to submit
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [servingType, size, sweetness, ice, selectedToppings, quantity, note]);

  // Dynamic Price Resolver per Serving Type (ร้อน / เย็น / ปั่น) and Cup Size
  const resolvePriceForSize = (targetSize) => {
    const defaultM = Number(drink.price || 0);

    if (servingType === 'hot') {
      const hotM = drink.priceHot !== undefined && drink.priceHot !== '' ? Number(drink.priceHot) : defaultM;
      if (targetSize === 'S') {
        return drink.priceHotS !== undefined && drink.priceHotS !== ''
          ? Number(drink.priceHotS)
          : (drink.priceS !== undefined && drink.priceS !== ''
              ? Number(drink.priceS)
              : (hotM > 10 ? hotM - 10 : hotM));
      }
      if (targetSize === 'L') {
        return drink.priceHotL !== undefined && drink.priceHotL !== ''
          ? Number(drink.priceHotL)
          : (drink.priceL !== undefined && drink.priceL !== ''
              ? Number(drink.priceL)
              : hotM + 10);
      }
      return hotM;
    }

    if (servingType === 'iced') {
      const icedM = drink.priceIced !== undefined && drink.priceIced !== '' ? Number(drink.priceIced) : defaultM;
      if (targetSize === 'S') {
        return drink.priceIcedS !== undefined && drink.priceIcedS !== ''
          ? Number(drink.priceIcedS)
          : (drink.priceS !== undefined && drink.priceS !== ''
              ? Number(drink.priceS)
              : (icedM > 10 ? icedM - 10 : icedM));
      }
      if (targetSize === 'L') {
        return drink.priceIcedL !== undefined && drink.priceIcedL !== ''
          ? Number(drink.priceIcedL)
          : (drink.priceL !== undefined && drink.priceL !== ''
              ? Number(drink.priceL)
              : icedM + 10);
      }
      return icedM;
    }

    if (servingType === 'frappe') {
      const addon = Number(drink.frappeAddon !== undefined ? drink.frappeAddon : 10);
      const frappeM = drink.priceFrappe !== undefined && drink.priceFrappe !== ''
        ? Number(drink.priceFrappe)
        : defaultM + addon;
      if (targetSize === 'S') {
        return drink.priceFrappeS !== undefined && drink.priceFrappeS !== ''
          ? Number(drink.priceFrappeS)
          : (drink.priceS !== undefined && drink.priceS !== ''
              ? Number(drink.priceS) + addon
              : (defaultM > 10 ? defaultM - 10 + addon : defaultM + addon));
      }
      if (targetSize === 'L') {
        return drink.priceFrappeL !== undefined && drink.priceFrappeL !== ''
          ? Number(drink.priceFrappeL)
          : (drink.priceL !== undefined && drink.priceL !== ''
              ? Number(drink.priceL) + addon
              : defaultM + 10 + addon);
      }
      return frappeM;
    }

    // Default / other
    if (targetSize === 'S') {
      return drink.priceS !== undefined && drink.priceS !== ''
        ? Number(drink.priceS)
        : (defaultM > 10 ? defaultM - 10 : defaultM);
    }
    if (targetSize === 'L') {
      return drink.priceL !== undefined && drink.priceL !== ''
        ? Number(drink.priceL)
        : defaultM + 10;
    }
    return defaultM;
  };

  // Calculate item unit price
  const basePrice = showSizes ? resolvePriceForSize(size) : resolvePriceForSize('M');
  
  // Ice addon (only if iced)
  const icePrice = showIce ? (activeIce.find((i) => i.id === ice)?.price || 0) : 0;

  // Toppings price
  const toppingsPrice = showToppings
    ? selectedToppings.reduce((sum, tid) => {
        const top = availableToppings.find((t) => t.id === tid);
        return sum + (top ? top.price : 0);
      }, 0)
    : 0;

  const unitPrice = Math.max(0, basePrice + icePrice + toppingsPrice);
  const totalPrice = unitPrice * quantity;

  const toggleTopping = (toppingId) => {
    sound.tap();
    setSelectedToppings((prev) =>
      prev.includes(toppingId) ? prev.filter((id) => id !== toppingId) : [...prev, toppingId]
    );
  };

  const handleSubmit = () => {
    sound.addDrink();
    const servingTypeObj = SERVING_TYPES.find((st) => st.id === servingType) || { id: servingType, name: servingType };
    const customizedItem = {
      drinkId: drink.id,
      name: drink.name,
      nameEn: drink.nameEn,
      color: drink.color,
      category: drink.category,
      basePrice: drink.price,
      servingType,
      servingTypeName: servingTypeObj.name,
      size: showSizes ? size : null,
      sizeName: showSizes ? (activeSizes.find((s) => s.id === size)?.shortName || size) : null,
      sweetness: showSweetness ? sweetness : null,
      sweetnessLabel: showSweetness ? (activeSweetness.find((s) => s.id === sweetness)?.label || `${sweetness}%`) : null,
      ice: showIce ? ice : null,
      iceName: showIce ? (activeIce.find((i) => i.id === ice)?.name || ice) : null,
      toppings: showToppings ? selectedToppings.map((tid) => availableToppings.find((t) => t.id === tid)).filter(Boolean) : [],
      quantity,
      unitPrice,
      totalPrice,
      note: note.trim()
    };
    onAddToCart(customizedItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="border rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[88dvh] flex flex-col shadow-2xl overflow-hidden font-['Prompt',sans-serif] transition-colors"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div
          className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b shrink-0"
          style={{ backgroundColor: 'var(--bg-header)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <DrinkCupIcon
              color={drink.color}
              hasBoba={selectedToppings.includes('boba')}
              className="w-9 h-9 sm:w-10 sm:h-10 shrink-0"
              category={drink.category}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                {(() => {
                  const eff = getBadgeEffect(drink.badge);
                  return (
                    <>
                      <h2 className={`text-base sm:text-lg font-bold tracking-tight truncate flex items-center gap-1.5 ${eff ? eff.textClass : ''}`}>
                        {eff && <span className={`${eff.iconClass || ''} shrink-0`}>{eff.icon}</span>}
                        <span>{getMenuItemName(drink, language)}</span>
                      </h2>
                      {drink.badge && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${eff ? eff.badgeClass : 'bg-amber-500/20 text-amber-500 border border-amber-500/30'}`}>
                          {getBadgeName(drink.badge, language)}
                        </span>
                      )}
                    </>
                  );
                })()}
                {drink.originalPrice && Number(drink.originalPrice) > Number(drink.price) && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-md font-bold bg-rose-500/15 text-rose-500 border border-rose-500/30">
                    ลดพิเศษ (ปกติ {drink.originalPrice}฿)
                  </span>
                )}
              </div>
              <p className="text-[11px] opacity-70 truncate">{drink.nameEn}</p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.tap();
              onClose();
            }}
            className="w-8 h-8 rounded-xl flex items-center justify-center opacity-70 hover:opacity-100 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Customization Content */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-5 flex-1 text-xs sm:text-sm no-scrollbar">
          {/* 1. Serving Type (ร้อน / เย็น / ปั่น / อื่นๆ) */}
          {showServing && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">
                  1. รูปแบบการเสิร์ฟ
                </label>
                <span className="text-[11px] text-amber-400 font-medium">
                  {servingType === 'hot' && '🔥 เสิร์ฟร้อน'}
                  {servingType === 'iced' && '❄️ เสิร์ฟเย็น (เลือกน้ำแข็งได้)'}
                  {servingType === 'frappe' && '✨ ปั่นละเอียด (+10฿)'}
                  {servingType === 'other' && '☕ แบบปกติ'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {allowedServingTypes.map((stId) => {
                  const active = servingType === stId;
                  const item = SERVING_TYPES.find((s) => s.id === stId) || { id: stId, name: stId };
                  const getIcon = () => {
                    if (stId === 'hot') return <Flame className="w-4 h-4 text-rose-400" />;
                    if (stId === 'iced') return <Snowflake className="w-4 h-4 text-cyan-400" />;
                    if (stId === 'frappe') return <Sparkles className="w-4 h-4 text-purple-400" />;
                    return <Coffee className="w-4 h-4 text-amber-400" />;
                  };

                  return (
                    <button
                      key={stId}
                      type="button"
                      onClick={() => {
                        sound.tap();
                        setServingType(stId);
                      }}
                      className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1 active-press ${
                        active
                          ? 'bg-amber-500/15 border-amber-500 text-white shadow-sm ring-1 ring-amber-500 font-bold'
                          : 'bg-[#181D2C] border-[#252E42] text-[#9CA3AF] hover:text-[#D1D5DB] hover:bg-[#1E2538]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {getIcon()}
                        <span className="text-sm">{item.name}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {stId === 'frappe' ? (drink.frappeAddon !== undefined ? `+${drink.frappeAddon}฿` : '+10฿') : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. Size Selection (S / M / L) */}
          {showSizes && (
            <div>
              <label className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider block mb-2.5">
                2. {t('cupSize')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {activeSizes.map((s) => {
                  const active = size === s.id;
                  const displayPrice = `${resolvePriceForSize(s.id)}฿`;

                  const sizeLabel = s.id === 'S' ? 'เล็ก (S)' : s.id === 'M' ? 'กลาง (M)' : s.id === 'L' ? 'ใหญ่ (L)' : s.name;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        sound.tap();
                        setSize(s.id);
                      }}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all active-press ${
                        active
                          ? 'bg-[#F59E0B]/15 border-[#F59E0B] text-white shadow-sm ring-1 ring-[#F59E0B]'
                          : 'bg-[#181D2C] border-[#252E42] text-[#D1D5DB] hover:bg-[#1E2538]'
                      }`}
                    >
                      <div className="font-bold text-sm">{sizeLabel}</div>
                      <div className="text-[11px] text-amber-400 font-mono mt-0.5 font-bold">
                        {displayPrice || (s.tag || '')}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Sweetness Level */}
          {showSweetness && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">
                  3. {t('sweetness')}
                </label>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#252E42] text-[#F59E0B]">
                  {(() => {
                    const found = activeSweetness.find((s) => s.id === sweetness);
                    const label = found ? (t('sweet_' + found.id) !== ('sweet_' + found.id) ? t('sweet_' + found.id) : found.desc) : `${sweetness}%`;
                    return label;
                  })()}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {activeSweetness.map((sw) => {
                  const active = sweetness === sw.id;
                  const swText = t('sweet_' + sw.id) !== ('sweet_' + sw.id) ? t('sweet_' + sw.id) : sw.desc;
                  return (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => {
                        sound.tap();
                        setSweetness(sw.id);
                      }}
                      className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-1 active-press ${
                        active
                          ? 'bg-[#242D40] border-[#F59E0B] text-white ring-1 ring-[#F59E0B]'
                          : 'bg-[#181D2C] border-[#252E42] text-[#9CA3AF] hover:text-[#D1D5DB] hover:bg-[#1E2538]'
                      }`}
                    >
                      <span className="font-bold text-base tabular-nums">{sw.label}</span>
                      <span className="text-[10px] truncate w-full">{swText}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Ice Level (เฉพาะเมื่อเลือก "เย็น") */}
          {showIce && (
            <div className="animate-in fade-in duration-200">
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider flex items-center gap-1.5">
                  <Snowflake className="w-3.5 h-3.5 text-cyan-400" />
                  <span>4. {t('ice')} (เฉพาะเมนูเย็น)</span>
                </label>
                <span className="text-[10px] text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded-full border border-cyan-800">
                  ปรับตามชอบ
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {activeIce.map((ic) => {
                  const active = ice === ic.id;
                  const icText = t('ice_' + ic.id) !== ('ice_' + ic.id) ? t('ice_' + ic.id) : ic.name;
                  return (
                    <button
                      key={ic.id}
                      type="button"
                      onClick={() => {
                        sound.tap();
                        setIce(ic.id);
                      }}
                      className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-0.5 active-press ${
                        active
                          ? 'bg-[#06B6D4]/15 border-[#06B6D4] text-white ring-1 ring-[#06B6D4]'
                          : 'bg-[#181D2C] border-[#252E42] text-[#9CA3AF] hover:text-[#D1D5DB] hover:bg-[#1E2538]'
                      }`}
                    >
                      <span className="font-semibold text-sm">{icText}</span>
                      <span className="text-[11px] text-[#9CA3AF]">{ic.price > 0 ? `+${ic.price}฿` : ''}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. Topping Selection (Multi-select) */}
          {showToppings && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">
                  5. {t('toppings')} {drink.toppingsOption === 'custom' && '(ท็อปปิ้งเฉพาะเมนูนี้)'}
                </label>
                <span className="text-[10px] text-slate-400">เลือกได้หลายอย่าง</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {availableToppings.map((top) => {
                  const selected = selectedToppings.includes(top.id);
                  const topText = t('top_' + top.id) !== ('top_' + top.id) ? t('top_' + top.id) : top.name;
                  return (
                    <button
                      key={top.id}
                      type="button"
                      onClick={() => toggleTopping(top.id)}
                      className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between active-press ${
                        selected
                          ? 'bg-[#8B5CF6]/20 border-[#8B5CF6] text-white ring-1 ring-[#8B5CF6]'
                          : 'bg-[#181D2C] border-[#252E42] text-[#D1D5DB] hover:bg-[#1E2538]'
                      }`}
                    >
                      <div>
                        <div className="font-medium text-xs leading-snug">{topText}</div>
                        <div className="text-[11px] text-[#8B5CF6] font-semibold tabular-nums">
                          +{top.price} ฿
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                          selected
                            ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white'
                            : 'border-[#3D4761] bg-[#121622]'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. Special Note */}
          <div>
            <label className="text-xs font-semibold opacity-70 uppercase tracking-wider block mb-1.5">
              {t('notes')}
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('notesPlaceholder')}
              className="w-full border rounded-xl px-4 py-2.5 text-xs sm:text-sm focus:border-amber-500 focus:outline-none transition-colors"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
            />
          </div>
        </div>

        {/* Footer Action Bar */}
        <div
          className="p-3.5 sm:p-4 border-t flex items-center justify-between gap-3 shrink-0"
          style={{ backgroundColor: 'var(--bg-header)', borderColor: 'var(--border-subtle)' }}
        >
          {/* Quantity Selector */}
          <div
            className="flex items-center gap-1.5 border rounded-xl p-1 shrink-0"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={() => {
                sound.tap();
                setQuantity((q) => Math.max(1, q - 1));
              }}
              className="w-8 h-8 rounded-lg flex items-center justify-center opacity-70 hover:opacity-100 transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-8 text-center font-bold text-base tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => {
                sound.tap();
                setQuantity((q) => q + 1);
              }}
              className="w-8 h-8 rounded-lg flex items-center justify-center opacity-70 hover:opacity-100 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 sm:px-6 rounded-xl flex items-center justify-between shadow-md active-press transition-all cursor-pointer"
          >
            <span className="text-xs sm:text-sm">{t('addToCart')}</span>
            <span className="text-base sm:text-lg tabular-nums font-black">{totalPrice} ฿</span>
          </button>
        </div>
      </div>
    </div>
  );
}
