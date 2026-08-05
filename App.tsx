import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Animated, Easing, Image, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions,
} from 'react-native';
import { products as mockProducts, categories, type Product } from './src/features/discovery/data/catalog';
import { requestOtp, verifyOtp, fetchProducts, createCheckout, logout, saveBusinessDraft, fetchOrders, fetchProfile, confirmDelivery, openDispute, fetchMyBusiness, submitVerification, developmentApprove, fetchMyProducts, createProductDraft, publishProduct, fetchSellerBalance, processPayouts, createReview } from './src/services/api';
import { TrustRing } from './src/features/trust/components/TrustRing';
import { getPreference, setPreference } from './src/services/storage';
import { colors, radius, spacing } from './src/theme/tokens';

type Tab = 'home' | 'search' | 'cart' | 'orders' | 'profile';
type Screen = ScreenType | { kind: 'seller-dashboard' } | { kind: 'add-product' };

const formatKES = (amount: number) => `KSh ${amount.toLocaleString('en-KE')}`;

function Tag({ children, tone = 'emerald' }: { children: string; tone?: 'emerald' | 'gold' | 'warning' }) {
  const tint = tone === 'gold' ? colors.gold : tone === 'warning' ? colors.warning : colors.emeraldLight;
  const backgroundColor = tone === 'gold' ? colors.goldSoft : tone === 'warning' ? 'rgba(245,166,35,0.14)' : colors.emeraldSoft;
  return <View style={[styles.tag, { backgroundColor }]}><View style={[styles.tagDot, { backgroundColor: tint }]} /><Text style={[styles.tagText, { color: tint }]}>{children}</Text></View>;
}

function ProductCard({ product, onOpen, onAdd }: { product: Product; onOpen: () => void; onAdd: () => void }) {
  const discount = product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0;
  return (
    <Pressable style={({ pressed }) => [styles.productCard, pressed && styles.pressed]} onPress={onOpen}>
      <View style={styles.productImageWrap}>
        <Image source={{ uri: product.image }} style={styles.productImage} />
        {discount > 0 && <View style={styles.discount}><Text style={styles.discountText}>−{discount}%</Text></View>}
        <View style={styles.heart}><Text>♡</Text></View>
      </View>
      <View style={styles.productBody}>
        <View style={styles.cardSeller}><Text numberOfLines={1} style={styles.cardSellerText}>{product.seller}</Text><Text style={styles.verified}>●</Text></View>
        <Text numberOfLines={2} style={styles.productTitle}>{product.title}</Text>
        <Text style={styles.rating}>★ {Number(product.rating || 0).toFixed(1)} <Text style={styles.reviewCount}>({product.reviewCount || 0})</Text></Text>
        <View style={styles.priceLine}><Text style={styles.price}>{formatKES(product.price)}</Text>{product.compareAt && <Text style={styles.compareAt}>{formatKES(product.compareAt)}</Text>}</View>
        <View style={styles.cardFoot}><Tag tone="gold">Escrow</Tag><Pressable accessibilityLabel={`Add ${product.title} to cart`} onPress={(event) => { event.stopPropagation(); onAdd(); }} style={styles.add}><Text style={styles.addText}>+</Text></Pressable></View>
      </View>
    </Pressable>
  );
}

function Search({ onOpen, onAdd }: { onOpen: (p: Product) => void; onAdd: (p: Product) => void }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | undefined>();
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setLoading(true);
      fetchProducts(query, category).then((res) => {
        // Map to standard product format similar to dynamicProducts
        const mapped = res.data.map((p: any, index: number) => ({
          id: p.id,
          title: p.title,
          price: p.priceMinor,
          description: p.description,
          seller: p.businessId === '00000000-0000-0000-0000-000000000001' ? 'Mock Seller' : 'Verified Business',
          sellerLevel: 3,
          trustScore: p.trustScore ?? 50,
          rating: 4.5,
          reviewCount: 12,
          image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
          delivery: 'Tomorrow · 9:00 AM–12:00 PM',
          deliveryConfidence: 95,
          completedOrders: 10,
          disputeRate: 0,
        }));
        setResults(mapped);
      }).catch(console.error).finally(() => setLoading(false));
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query, category]);

  const allCategories = [
    { slug: 'electronics', name: 'Electronics & Gadgets' },
    { slug: 'fashion', name: 'Fashion & Apparel' },
    { slug: 'home', name: 'Home & Office' },
    { slug: 'beauty', name: 'Health & Beauty' },
    { slug: 'motors', name: 'Vehicles & Parts' },
  ];

  return <View style={{ flex: 1, backgroundColor: colors.ink }}>
    <View style={{ padding: 16, paddingTop: 24, backgroundColor: colors.inkCard, borderBottomWidth: 1, borderColor: colors.line }}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search for verified products..."
        placeholderTextColor={colors.textDim}
        style={[styles.input, { marginBottom: 12 }]}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Pressable onPress={() => setCategory(undefined)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: category === undefined ? colors.emerald : colors.line, backgroundColor: category === undefined ? colors.emerald : 'transparent' }}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: category === undefined ? colors.white : colors.textMuted }}>ALL</Text>
        </Pressable>
        {allCategories.map(cat => (
          <Pressable key={cat.slug} onPress={() => setCategory(cat.slug)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: category === cat.slug ? colors.emerald : colors.line, backgroundColor: category === cat.slug ? colors.emerald : 'transparent' }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: category === cat.slug ? colors.white : colors.textMuted }}>{cat.name.toUpperCase()}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      {loading ? (
        <Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: 32 }}>Searching...</Text>
      ) : results.length === 0 ? (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderSymbol}>⌕</Text>
          <Text style={styles.emptyTitle}>No results found</Text>
          <Text style={styles.placeholderText}>Try adjusting your search or category filter.</Text>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
          {results.map((product) => (
            <View key={product.id} style={{ width: '47%' }}>
              <ProductCard product={product} onOpen={() => onOpen(product)} onAdd={() => onAdd(product)} />
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  </View>;
}

function Home({ onOpen, onAdd, dynamicProducts }: { onOpen: (p: Product) => void; onAdd: (p: Product) => void; dynamicProducts: Product[] }) {
  return <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
    <View style={styles.header}><View><Text style={styles.kicker}>GOOD MORNING,</Text><Text style={styles.display}>Amina</Text></View><View style={styles.avatar}><Text style={styles.avatarText}>A</Text></View></View>
    <View style={styles.trustBanner}><View style={styles.shield}><Text style={styles.shieldText}>♜</Text></View><View style={styles.trustCopy}><Text style={styles.trustTitle}>Every seller is verified</Text><Text style={styles.trustSub}>Your payment stays in escrow until you confirm delivery.</Text></View><Text style={styles.arrow}>›</Text></View>
    <Section title="Shop by category"><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>{categories.map(([emoji, label]) => <View key={label} style={styles.category}><View style={styles.categoryIcon}><Text style={styles.emoji}>{emoji}</Text></View><Text style={styles.categoryLabel}>{label}</Text></View>)}</ScrollView></Section>
    <Section title="Verified deals" accent="↗" action="See all"><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalCards}>{dynamicProducts.map((product) => <ProductCard key={product.id} product={product} onOpen={() => onOpen(product)} onAdd={() => onAdd(product)} />)}</ScrollView></Section>
    <Section title="Trusted sellers" accent="✦" action="See all"><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalCards}>{dynamicProducts.slice(0, 2).map((product) => <SellerCard key={product.id} product={product} onOpen={() => onOpen(product)} />)}</ScrollView></Section>
    <View style={styles.howCard}><View><Text style={styles.howKicker}>HOW TRUST MARKET WORKS</Text><Text style={styles.howTitle}>Your money is safe{`\n`}until you say so.</Text><Text style={styles.howSub}>Pay into escrow → seller ships → you inspect → seller gets paid.</Text><View style={styles.goldButton}><Text style={styles.goldButtonText}>Learn how you’re protected  ›</Text></View></View></View>
  </ScrollView>;
}

function Section({ title, accent, action, children }: { title: string; accent?: string; action?: string; children: ReactNode }) {
  return <View style={styles.section}><View style={styles.sectionHead}><Text style={styles.sectionTitle}>{accent ? `${accent}  ${title}` : title}</Text>{action && <Text style={styles.seeAll}>{action}</Text>}</View>{children}</View>;
}

function SellerCard({ product, onOpen }: { product: Product; onOpen: () => void }) {
  return <Pressable style={({ pressed }) => [styles.sellerCard, pressed && styles.pressed]} onPress={onOpen}><Image source={{ uri: product.image }} style={styles.sellerCover} /><View style={styles.coverShade} /><View style={styles.sellerLogo}><Text style={styles.sellerLogoText}>{product.seller.slice(0, 1)}</Text></View><View style={styles.sellerBody}><View style={styles.sellerTop}><View style={{ flex: 1 }}><Text numberOfLines={1} style={styles.sellerName}>{product.seller}</Text><Tag tone={product.sellerLevel === 'Trusted merchant' ? 'gold' : 'emerald'}>{product.sellerLevel}</Tag></View><TrustRing score={product.trustScore} size={50} /></View><Text style={styles.sellerMeta}>📍 Nairobi · {product.completedOrders.toLocaleString('en-KE')} verified orders</Text></View></Pressable>;
}

function ProductDetail({ product, onBack, onPassport, onAdd }: { product: Product; onBack: () => void; onPassport: () => void; onAdd: () => void }) {
  const [quantity, setQuantity] = useState(1);
  return <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: 0, paddingBottom: 116 }]} showsVerticalScrollIndicator={false}>
    <View style={styles.hero}><Image source={{ uri: product.image }} style={styles.heroImage} /><View style={styles.heroControls}><Pressable onPress={onBack} style={styles.iconButton}><Text style={styles.iconText}>‹</Text></Pressable><View style={styles.heroRight}><Pressable style={styles.iconButton}><Text style={styles.iconText}>↗</Text></Pressable><Pressable style={styles.iconButton}><Text style={styles.iconText}>♡</Text></Pressable></View></View></View>
    <View style={styles.detailBody}><Pressable style={styles.sellerDetail} onPress={onPassport}><View style={styles.sellerLogo}><Text style={styles.sellerLogoText}>{product.seller.slice(0, 1)}</Text></View><View style={{ flex: 1 }}><View style={styles.nameLine}><Text style={styles.sellerName}>{product.seller}</Text><Text style={styles.verified}>●</Text></View><Text style={styles.sellerMeta}>{product.sellerLevel} · {product.completedOrders.toLocaleString('en-KE')} orders</Text></View><TrustRing score={product.trustScore} size={48} /></Pressable>
      <Text style={styles.detailTitle}>{product.title}</Text><View style={styles.detailPriceLine}><Text style={styles.detailPrice}>{formatKES(product.price)}</Text>{product.compareAt && <Text style={styles.compareAt}>{formatKES(product.compareAt)}</Text>}</View>
      <Text style={styles.detailMeta}>★ {Number(product.rating || 0).toFixed(1)} · {product.reviewCount || 0} verified reviews · In stock</Text>
      <View style={styles.protectionCard}><Protection icon="♜" tone="gold" title="Escrow-protected" text="Payment is held until you confirm delivery." /><Protection icon="↗" tone="emerald" title="Tracked delivery" text={product.delivery} /><Protection icon="✓" tone="emerald" title="AI trust check: Low risk" text="Based on verified platform activity." /></View>
      <Pressable style={styles.advisor} onPress={onPassport}><Text style={styles.advisorKicker}>✦ AI TRUST ADVISOR</Text><Text style={styles.advisorTitle}>This seller has consistently delivered similar products on time.</Text><Text style={styles.advisorSub}>Price is within the normal verified-market range. Confidence is high based on platform activity.</Text><Text style={styles.advisorAction}>See the evidence in Trust Passport  ›</Text></Pressable>
      <View style={styles.detailSection}><Text style={styles.sectionTitle}>Description</Text><Text style={styles.bodyText}>{product.description}</Text></View>
      <View style={styles.detailSection}><Text style={styles.sectionTitle}>Quantity</Text><View style={styles.quantity}><Pressable onPress={() => setQuantity(Math.max(1, quantity - 1))} style={styles.qtyButton}><Text style={styles.qtyText}>−</Text></Pressable><Text style={styles.qtyValue}>{quantity}</Text><Pressable onPress={() => setQuantity(quantity + 1)} style={styles.qtyButton}><Text style={styles.qtyText}>+</Text></Pressable></View></View>
    </View>
    <View style={styles.buyBar}><View><Text style={styles.totalLabel}>TOTAL ({quantity} ITEM{quantity > 1 ? 'S' : ''})</Text><Text style={styles.total}>{formatKES(product.price * quantity)}</Text></View><Pressable style={styles.buyButton} onPress={() => onAdd()}><Text style={styles.buyButtonText}>Buy now  🛍</Text></Pressable></View>
  </ScrollView>;
}

function Protection({ icon, tone, title, text }: { icon: string; tone: 'gold' | 'emerald'; title: string; text: string }) { const color = tone === 'gold' ? colors.gold : colors.emeraldLight; return <View style={styles.protection}><View style={[styles.protectionIcon, { backgroundColor: tone === 'gold' ? colors.goldSoft : colors.emeraldSoft }]}><Text style={[styles.protectionSymbol, { color }]}>{icon}</Text></View><View style={{ flex: 1 }}><Text style={styles.protectionTitle}>{title}</Text><Text style={styles.protectionText}>{text}</Text></View></View>; }

function Passport({ product, onBack }: { product: Product; onBack: () => void }) {
  return <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}><Pressable onPress={onBack} style={styles.backText}><Text style={styles.backTextLabel}>‹  Back to product</Text></Pressable><Text style={styles.kicker}>TRUST PASSPORT</Text><View style={styles.passportHero}><View style={styles.sellerLogo}><Text style={styles.sellerLogoText}>{product.seller.slice(0, 1)}</Text></View><View style={{ flex: 1 }}><Text style={styles.passportName}>{product.seller}</Text><Tag tone="gold">{product.sellerLevel}</Tag><Text style={styles.passportSub}>Verified business in Nairobi</Text></View><TrustRing score={product.trustScore} size={70} /></View><Text style={styles.passportIntro}>Trust is earned through verified evidence and consistent marketplace behaviour.</Text><View style={styles.metrics}><Metric value="98.4%" label="Delivery success" /><Metric value={product.completedOrders.toLocaleString('en-KE')} label="Successful orders" /><Metric value={`${product.disputeRate}%`} label="Dispute rate" /><Metric value="1.8 days" label="Average delivery" /></View><View style={styles.passportCard}><Text style={styles.cardHeading}>Verification evidence</Text><TimelineItem date="January 2026" title="Business verified" text="Registration and ownership checks approved." /><TimelineItem date="March 2026" title="Physical inspection passed" text="Business location inspected by Trust Market." /><TimelineItem date="June 2026" title="Delivery commitment: excellent" text="On-time performance is above marketplace threshold." /><TimelineItem date="Today" title="Trust Score updated" text="Based on current verified order, delivery and case data." last /></View><View style={styles.disclaimer}><Text style={styles.disclaimerTitle}>About this Trust Passport</Text><Text style={styles.disclaimerText}>It shows verified, privacy-safe platform evidence. A Trust Score is different from customer rating and is not a guarantee.</Text></View></ScrollView>;
}

function Metric({ value, label }: { value: string; label: string }) { return <View style={styles.metric}><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>; }
function TimelineItem({ date, title, text, last = false }: { date: string; title: string; text: string; last?: boolean }) { return <View style={styles.timelineItem}><View style={styles.timelineRail}><View style={styles.timelineDot} />{!last && <View style={styles.timelineLine} />}</View><View style={styles.timelineCopy}><Text style={styles.timelineDate}>{date}</Text><Text style={styles.timelineTitle}>✓ {title}</Text><Text style={styles.timelineText}>{text}</Text></View></View>; }

function PlaceholderTab({ title, body, symbol, actionText, onAction }: { title: string; body: string; symbol: string; actionText?: string; onAction?: () => void }) { return <View style={styles.placeholder}><Text style={styles.placeholderSymbol}>{symbol}</Text><Text style={styles.display}>{title}</Text><Text style={styles.placeholderText}>{body}</Text>{actionText && <Pressable style={styles.secondaryButton} onPress={onAction}><Text style={styles.secondaryButtonText}>{actionText}</Text></Pressable>}</View>; }

function Orders({ items, total, orderId, status, onShop, onStatusChange, onDispute }: { items: Product[]; total: number; orderId?: string; status?: string; onShop: () => void; onStatusChange?: () => void; onDispute: () => void }) {
  const [loading, setLoading] = useState(false);
  const [issueOpen, setIssueOpen] = useState(false);
  if (items.length === 0) return <PlaceholderTab symbol="◌" title="Protected orders" body="When you check out, this is where you will see delivery evidence, escrow status and support options." />;
  const item = items[0];
  const received = status === 'released';
  const disputed = status === 'disputed';
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const handleReceive = async () => {
    if (!orderId) return;
    try {
      setLoading(true);
      await confirmDelivery(orderId);
      if (onStatusChange) onStatusChange();
    } catch (e) {
      alert('Failed to confirm delivery');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async () => {
    if (!orderId || !item?.id || rating === 0) return;
    try {
      setLoading(true);
      await createReview(item.id, rating, comment);
      setReviewSubmitted(true);
    } catch (e: any) {
      alert(e.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return <ScrollView contentContainerStyle={styles.ordersScroll} showsVerticalScrollIndicator={false}>
    <Text style={styles.display}>Your order</Text>
    <Text style={styles.orderId}>{orderId ? `ORDER ${orderId.split('-')[0].toUpperCase()}` : 'ORDER TM-2026-0812'} · PROTECTED</Text>
    <View style={styles.orderHero}><Image source={{ uri: item.image }} style={styles.orderImage} /><View style={{ flex: 1 }}><Text numberOfLines={2} style={styles.orderTitle}>{item.title}</Text><Text style={styles.orderSeller}>{item.seller} · verified business</Text><Text style={styles.orderPrice}>{formatKES(total)}</Text></View></View>
    <View style={[styles.escrowStatus, disputed && { backgroundColor: 'rgba(245,166,35,0.1)', borderColor: 'rgba(245,166,35,0.3)' }]}>
      <View style={[styles.escrowIcon, disputed && { backgroundColor: colors.warning }]}>
        <Text style={styles.escrowIconText}>{disputed ? '✋' : '♜'}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.escrowTitle, disputed && { color: colors.warning }]}>{disputed ? 'Escrow frozen (Disputed)' : received ? 'Delivery confirmed' : 'Payment held safely in escrow'}</Text>
        <Text style={styles.escrowText}>{disputed ? 'Your payment is locked while Trust Market investigates this issue.' : received ? 'The seller payout will proceed according to the escrow policy.' : 'The seller cannot receive funds until you inspect and confirm delivery.'}</Text>
      </View>
    </View>
    <View style={styles.deliveryCard}><View style={styles.deliveryHead}><View><Text style={styles.cardHeading}>Delivery promise</Text><Text style={styles.deliveryWindow}>Tomorrow · 9:00 AM–12:00 PM</Text></View><Tag>96% confidence</Tag></View><Text style={styles.deliveryHint}>Based on verified deliveries from this seller and courier route performance.</Text><OrderStep title="Order confirmed" text="Your payment is recorded in the escrow ledger." complete /><OrderStep title="Seller prepares your package" text="You’ll receive one meaningful update when it is in transit." complete /><OrderStep title="Courier handoff and delivery" text="Track delivery and check the package seal before opening." active={!received && !disputed} /><OrderStep title="Inspect and confirm" text="Confirm only after checking the item. Report an issue if anything is wrong." active={received || disputed} last /></View>
    {!received && !disputed && <Pressable disabled={loading} style={[styles.fullButton, loading && styles.buttonDisabled]} onPress={handleReceive}><Text style={styles.fullButtonText}>{loading ? 'Confirming...' : 'I received and inspected this order'}</Text></Pressable>}
    {received && !reviewSubmitted && (
      <View style={{ marginTop: 16, padding: 16, backgroundColor: colors.inkCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 8 }}>Rate this product</Text>
        <Text style={{ fontSize: 13, color: colors.textMuted, marginBottom: 16 }}>Your review helps other buyers and affects the seller's Trust Score.</Text>
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
          {[1, 2, 3, 4, 5].map(star => (
            <Pressable key={star} onPress={() => setRating(star)}>
              <Text style={{ fontSize: 32, color: rating >= star ? colors.gold : colors.line }}>★</Text>
            </Pressable>
          ))}
        </View>
        <TextInput value={comment} onChangeText={setComment} placeholder="Optional comment" placeholderTextColor={colors.textDim} style={[styles.input, { height: 80, textAlignVertical: 'top', marginBottom: 16 }]} multiline />
        <Pressable disabled={loading || rating === 0} style={[styles.fullButton, (loading || rating === 0) && styles.buttonDisabled]} onPress={handleReview}>
          <Text style={styles.fullButtonText}>{loading ? 'Submitting...' : 'Submit Review'}</Text>
        </Pressable>
      </View>
    )}
    {received && reviewSubmitted && <View style={styles.receivedNotice}><Text style={styles.receivedNoticeTitle}>Review submitted</Text><Text style={styles.receivedNoticeText}>Thank you for your feedback! It has been recorded.</Text></View>}
    {received && !reviewSubmitted && <View style={[styles.receivedNotice, { marginTop: 16 }]}><Text style={styles.receivedNoticeTitle}>Confirmation recorded</Text><Text style={styles.receivedNoticeText}>Thank you. We will retain the evidence and ledger record for your protection.</Text></View>}
    {!received && !disputed && <Pressable style={styles.issueButton} onPress={() => setIssueOpen((open) => !open)}><Text style={styles.issueButtonText}>{issueOpen ? 'Close support options' : 'Report a delivery or item issue'}</Text></Pressable>}
    {issueOpen && !disputed && <View style={styles.issuePanel}><Text style={styles.issuePanelTitle}>Keep the evidence</Text><Text style={styles.issuePanelText}>Take photos of the item, packaging and seal before opening a dispute. Support will review the order, delivery and message records.</Text><Pressable style={[styles.fullButton, { backgroundColor: colors.warning, minHeight: 40, marginTop: 12 }]} onPress={onDispute}><Text style={[styles.fullButtonText, { color: colors.white }]}>Initiate Dispute</Text></Pressable></View>}
    <Pressable style={styles.textButton} onPress={onShop}><Text style={styles.textButtonLabel}>Continue shopping</Text></Pressable>
  </ScrollView>;
}

function OrderStep({ title, text, complete = false, active = false, last = false }: { title: string; text: string; complete?: boolean; active?: boolean; last?: boolean }) { return <View style={styles.orderStep}><View style={styles.orderStepRail}><View style={[styles.orderStepDot, complete && styles.orderStepComplete, active && styles.orderStepActive]}><Text style={styles.orderStepSymbol}>{complete ? '✓' : active ? '•' : ''}</Text></View>{!last && <View style={styles.orderStepLine} />}</View><View style={styles.orderStepCopy}><Text style={styles.orderStepTitle}>{title}</Text><Text style={styles.orderStepText}>{text}</Text></View></View>; }

function AuthScreen({ onComplete, onClose, initialMode = 'signin' }: { onComplete: () => void; onClose?: () => void; initialMode?: 'signin' | 'signup' }) {
  const [phone, setPhone] = useState('+254 ');
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [otpMode, setOtpMode] = useState(false);
  const [otp, setOtp] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [loading, setLoading] = useState(false);
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const validPhone = phone.replace(/\D/g, '').length >= 12;

  const handleRequest = async () => {
    try {
      setLoading(true);
      const res = await requestOtp(phone);
      setChallengeId(res.data.challengeId);
      if (res.data.developmentCode) setOtp(res.data.developmentCode);
      setOtpMode(true);
    } catch (e) {
      alert('Failed to request OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    try {
      setLoading(true);
      await verifyOtp(challengeId, otp);
      onComplete();
    } catch (e) {
      alert('Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const title = mode === 'signup' ? 'Create your account' : 'Welcome back';
  const intro = mode === 'signup' ? 'Create a verified Level 1 buyer account with your Kenyan mobile number.' : 'Enter your Kenyan mobile number. We’ll send a one-time code to verify it.';
  return <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled"><View style={[styles.authShell, wide && styles.authShellWide]}>{onClose && <Pressable onPress={onClose} style={styles.authClose}><Text style={styles.authCloseText}>✕</Text></Pressable>}<View style={[styles.authVisual, wide && styles.authVisualWide]}><Image source={require('./assets/trust market verification.png')} resizeMode="cover" style={styles.authVisualImage} /><View style={styles.authVisualShade} /><View style={styles.authVisualCopy}><View style={styles.authMark}><Text style={styles.authMarkText}>♜</Text></View><Text style={styles.authName}>Trust Market</Text><Text style={styles.authTagline}>Shop with evidence. Pay with confidence.</Text></View></View><View style={[styles.authPanel, wide && styles.authPanelWide]}><View style={styles.authModeRow}><Pressable onPress={() => { setMode('signin'); setOtpMode(false); }} style={[styles.authMode, mode === 'signin' && styles.authModeActive]}><Text style={[styles.authModeText, mode === 'signin' && styles.authModeTextActive]}>Sign in</Text></Pressable><Pressable onPress={() => { setMode('signup'); setOtpMode(false); }} style={[styles.authMode, mode === 'signup' && styles.authModeActive]}><Text style={[styles.authModeText, mode === 'signup' && styles.authModeTextActive]}>Create account</Text></Pressable></View>{!otpMode ? <><Text style={styles.authTitle}>{title}</Text><Text style={styles.authBody}>{intro}</Text><Text style={styles.fieldLabel}>MOBILE NUMBER</Text><TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" placeholder="+254 712 345 678" placeholderTextColor={colors.textDim} style={styles.input} /><View style={styles.safeNote}><Text style={styles.safeNoteIcon}>♜</Text><Text style={styles.safeNoteText}>We will never ask for your M-Pesa PIN or OTP outside this secure sign-in step.</Text></View><Pressable disabled={!validPhone || loading} style={[styles.fullButton, (!validPhone || loading) && styles.buttonDisabled]} onPress={handleRequest}><Text style={styles.fullButtonText}>{loading ? 'Sending...' : mode === 'signup' ? 'Create account securely' : 'Send verification code'}</Text></Pressable><Text style={styles.authFoot}>{mode === 'signup' ? 'Your phone verification creates a Level 1 buyer account.' : 'New here? Switch to Create account to join Trust Market.'}</Text></> : <><Text style={styles.authTitle}>Check your phone</Text><Text style={styles.authBody}>We sent a six-digit verification code to {phone}.</Text><Text style={styles.fieldLabel}>ONE-TIME CODE</Text><TextInput value={otp} onChangeText={(value) => setOtp(value.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} placeholder="••••••" placeholderTextColor={colors.textDim} style={[styles.input, styles.otpInput]} /><Pressable disabled={otp.length !== 6 || loading} style={[styles.fullButton, (otp.length !== 6 || loading) && styles.buttonDisabled]} onPress={handleVerify}><Text style={styles.fullButtonText}>{loading ? 'Verifying...' : 'Verify and continue'}</Text></Pressable><Pressable style={styles.textButton} onPress={() => setOtpMode(false)}><Text style={styles.textButtonLabel}>Use a different number</Text></Pressable></>}<Text style={styles.authLegal}>By continuing, you agree to Trust Market’s Terms and Privacy Notice. Transaction protection is subject to the applicable escrow policy.</Text></View></View></ScrollView>;
}

function GlowingGetStartedButton({ onPress }: { onPress: () => void }) {
  const rotation = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.loop(Animated.timing(rotation, { toValue: 1, duration: 3200, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }));
    animation.start();
    return () => animation.stop();
  }, [rotation]);
  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return <View style={styles.glowButtonWrap}><Animated.View style={[styles.glowButtonRing, { transform: [{ rotate }] }]}><View style={styles.glowButtonSpark} /></Animated.View><Pressable style={styles.glowButtonCore} onPress={onPress}><Text style={styles.glowButtonText}>Get started  ›</Text></Pressable></View>;
}

function WelcomeScreen({ onStart }: { onStart: () => void }) {
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const [slide, setSlide] = useState(0);
  const slides = [
    { eyebrow: 'COMMERCE BUILT ON TRUST', title: 'Buy with proof.\nSell with trust.', body: 'A safer marketplace where verified businesses earn confidence and your payment stays protected in escrow until delivery.', image: require('./assets/trust-market-happy-client.png') },
    { eyebrow: 'VERIFIED BY EVIDENCE', title: 'Know who\nyou buy from.', body: 'Explore a seller’s Trust Passport, verification level, delivery record and the evidence behind every badge.', image: require('./assets/trust market verification.png') },
    { eyebrow: 'PAY WITH CONFIDENCE', title: 'Your money\nstays protected.', body: 'Eligible payments are held in escrow until delivery and inspection, with clear support options if anything goes wrong.', image: require('./assets/trust market delivery.png') },
  ];
  const current = slides[slide];
  return (
    <ScrollView contentContainerStyle={styles.welcomeScroll}>
      <View style={[styles.welcomeContainer, wide && styles.welcomeContainerWide]}>
        <View style={[styles.welcomeImageWrap, wide && styles.welcomeImageWrapWide]}>
          <Image source={current.image} resizeMode="cover" style={styles.welcomeImage} />
          <View style={styles.welcomeImageShade} />
          <View style={styles.welcomeBrand}>
            <Image source={require('./assets/icon.png')} style={styles.welcomeLogo} />
            <Text style={styles.welcomeBrandText}>Trust Market</Text>
          </View>
          <Text style={styles.welcomeStep}>{slide + 1} / {slides.length}</Text>
        </View>
        <View style={[styles.welcomeContent, wide && styles.welcomeContentWide]}>
          <Text style={styles.welcomeEyebrow}>{current.eyebrow}</Text>
          <Text style={styles.welcomeTitle}>{current.title}</Text>
          <Text style={styles.welcomeBody}>{current.body}</Text>
          <View style={styles.welcomeProps}>
            {slide === 0 ? <>
              <Protection icon="♜" tone="gold" title="Escrow-protected payments" text="Your money stays held until you inspect your item." />
              <Protection icon="✓" tone="emerald" title="Evidence-led verified sellers" text="Understand why a business has earned your trust." />
            </> : <Protection icon={slide === 1 ? '✓' : '♜'} tone={slide === 1 ? 'emerald' : 'gold'} title={slide === 1 ? 'Trust information, not marketing' : 'Clear delivery and inspection steps'} text={slide === 1 ? 'See objective verification and performance signals before purchasing.' : 'Track the order, inspect the item and get help when something is wrong.'} />}
          </View>
          <View style={styles.welcomeControls}>
            <Pressable disabled={slide === 0} onPress={() => setSlide((value) => Math.max(0, value - 1))} style={[styles.welcomeBack, slide === 0 && styles.welcomeBackDisabled]}><Text style={styles.welcomeBackText}>‹ Back</Text></Pressable>
            <View style={styles.welcomeDots}>{slides.map((_, index) => <View key={index} style={[styles.welcomeDot, index === slide && styles.welcomeDotActive]} />)}</View>
            <Pressable onPress={() => setSlide((value) => Math.min(slides.length - 1, value + 1))} style={styles.welcomeNext}><Text style={styles.welcomeNextText}>{slide === slides.length - 1 ? 'Review' : 'Next ›'}</Text></Pressable>
          </View>
          <GlowingGetStartedButton onPress={onStart} />
          <Text style={styles.welcomeGuest}>You can explore first. Sign in only when you’re ready to buy or manage your profile.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

function Profile({ userProfile, openOrders, business, onSignOut, onSellerOnboarding, onSellerDashboard }: { userProfile: any; openOrders: number; business: any; onSignOut: () => void; onSellerOnboarding: () => void; onSellerDashboard: () => void }) {
  const handleSignOut = async () => {
    await logout();
    onSignOut();
  };
  return <ScrollView contentContainerStyle={styles.profileScroll}><View style={styles.profileHero}><View style={styles.profileAvatar}><Text style={styles.profileAvatarText}>A</Text></View><View><Text style={styles.display}>Amina Wanjiku</Text><Text style={styles.profilePhone}>{userProfile?.phone_e164 ?? '+254 712 ••• 892'}</Text><Tag>Level 1 · Verified customer</Tag></View></View><View style={styles.profileStats}><Metric value={String(openOrders)} label="Open orders" /><Metric value="—" label="Buyer rating" /><Metric value="1" label="Verification level" /></View><View style={styles.profileSection}><Text style={styles.kicker}>YOUR TRUST</Text><View style={styles.profileCard}><Text style={styles.profileCardTitle}>Build trust safely</Text><Text style={styles.profileCardBody}>Complete successful purchases, provide truthful feedback and keep your account secure. Buyer Trust is private and never shown to sellers.</Text><Text style={styles.profileLink}>Learn how buyer trust works  ›</Text></View></View><View style={styles.profileSection}><Text style={styles.kicker}>SELL ON TRUST MARKET</Text>{business && business.current_trust_level >= 3 ? (<Pressable style={styles.sellerJourney} onPress={onSellerDashboard}><View style={[styles.sellerJourneyIcon, { backgroundColor: colors.emerald }]}><Text style={[styles.sellerJourneySymbol, { color: colors.white }]}>♜</Text></View><View style={{ flex: 1 }}><Text style={styles.profileCardTitle}>Seller Dashboard</Text><Text style={styles.profileCardBody}>Manage your products, orders, and business profile.</Text></View><Text style={styles.arrow}>›</Text></Pressable>) : (<Pressable style={styles.sellerJourney} onPress={onSellerOnboarding}><View style={styles.sellerJourneyIcon}><Text style={styles.sellerJourneySymbol}>♜</Text></View><View style={{ flex: 1 }}><Text style={styles.profileCardTitle}>{business ? 'Resume seller journey' : 'Start your seller journey'}</Text><Text style={styles.profileCardBody}>Create drafts at Level 2. Publish only after business verification at Level 3.</Text></View><Text style={styles.arrow}>›</Text></Pressable>)}</View><View style={styles.profileSection}><Text style={styles.kicker}>ACCOUNT</Text><View style={styles.menuCard}><MenuRow label="Notifications" value="On" /><MenuRow label="Privacy & data" value="Manage" /><MenuRow label="Help & support" value="Get help" /><Pressable onPress={handleSignOut} style={styles.menuRow}><Text style={[styles.menuLabel, { color: colors.danger }]}>Sign out</Text><Text style={[styles.menuValue, { color: colors.danger }]}>›</Text></Pressable></View></View></ScrollView>;
}

function MenuRow({ label, value }: { label: string; value: string }) { return <View style={styles.menuRow}><Text style={styles.menuLabel}>{label}</Text><Text style={styles.menuValue}>{value}  ›</Text></View>; }

function SellerOnboarding({ onBack, onStartVerification }: { onBack: () => void; onStartVerification: () => void }) {
  return <ScrollView contentContainerStyle={styles.sellerOnboardingScroll}><Pressable onPress={onBack} style={styles.backText}><Text style={styles.backTextLabel}>‹  Back to profile</Text></Pressable><Text style={styles.kicker}>PROGRESSIVE TRUST</Text><Text style={styles.onboardingTitle}>Earn trust as you grow your business.</Text><Text style={styles.authBody}>You can begin your seller profile without publishing immediately. Every level has clear evidence and permissions.</Text><View style={styles.levelCard}><Level number="1" title="Verified customer" body="Phone and email verification. Purchase, review verified orders and report suspicious listings." status="Complete" /><Level number="2" title="Basic seller" body="Add national ID and selfie/liveness verification. Create a business profile and save product drafts." status="Next" /><Level number="3" title="Business verified" body="Submit business documents and location for review. After approval, publish products and receive orders." status="Locked" /><Level number="4" title="Physically verified" body="An approved on-site inspection earns a visible physical-verification badge." status="Later" /><Level number="5" title="Trusted merchant" body="Earned through reliable delivery, low disputes, high ratings and sustained compliance." status="Earned over time" last /></View><View style={styles.onboardingNotice}><Text style={styles.onboardingNoticeTitle}>Your documents stay private</Text><Text style={styles.onboardingNoticeText}>Identity and business documents are reviewed through a secure workflow. They are never displayed in your public Trust Passport.</Text></View><Pressable style={styles.fullButton} onPress={onStartVerification}><Text style={styles.fullButtonText}>Start Level 2 verification</Text></Pressable></ScrollView>;
}

function SellerVerification({ onBack, onProceed }: { onBack: () => void; onProceed: () => void }) {
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('');
  const [area, setArea] = useState('');
  const [identityConsent, setIdentityConsent] = useState(false);
  const [locationConsent, setLocationConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const completed = [businessName, category, area, identityConsent, locationConsent].filter(Boolean).length;
  const ready = completed === 5;

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await saveBusinessDraft({ tradingName: businessName, category, approximateArea: area, identityConsent, locationConsent });
      setSubmitted(true);
    } catch (e) {
      alert('Failed to save draft');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) return <ScrollView contentContainerStyle={styles.sellerOnboardingScroll}><Pressable onPress={onBack} style={styles.backText}><Text style={styles.backTextLabel}>‹  Back to profile</Text></Pressable><View style={styles.verificationSuccess}><Text style={styles.verificationSuccessIcon}>✓</Text><Text style={styles.onboardingTitle}>Your Level 2 checklist is ready.</Text><Text style={styles.authBody}>Your business profile draft has been saved. Secure ID, liveness and document collection will begin only after the protected verification service is connected.</Text><View style={styles.nextSteps}><Text style={styles.cardHeading}>What happens next</Text><Text style={styles.nextStep}>1. Verify identity and liveness</Text><Text style={styles.nextStep}>2. Add business documents and location evidence</Text><Text style={styles.nextStep}>3. Submit for an evidence-led Level 3 review</Text></View></View><Pressable style={[styles.fullButton, { marginTop: 20 }]} onPress={onProceed}><Text style={styles.fullButtonText}>Proceed to Level 3 Document Upload</Text></Pressable></ScrollView>;
  return <ScrollView contentContainerStyle={styles.sellerOnboardingScroll} keyboardShouldPersistTaps="handled"><Pressable onPress={onBack} style={styles.backText}><Text style={styles.backTextLabel}>‹  Back to seller journey</Text></Pressable><Text style={styles.kicker}>LEVEL 2 · BASIC SELLER</Text><Text style={styles.onboardingTitle}>Start a private seller profile.</Text><Text style={styles.authBody}>Complete the non-sensitive profile details first. Products remain drafts until your business is approved at Level 3.</Text><View style={styles.verificationProgress}><View style={styles.progressHeading}><Text style={styles.cardHeading}>Profile completeness</Text><Text style={styles.progressValue}>{completed}/5</Text></View><View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${completed * 20}%` }]} /></View><Text style={styles.progressHint}>Identity, document and exact location evidence are protected and never shown on your public Trust Passport.</Text></View><View style={styles.verificationForm}><Text style={styles.fieldLabel}>BUSINESS OR TRADING NAME</Text><TextInput value={businessName} onChangeText={setBusinessName} placeholder="e.g. Nairobi Tech Hub" placeholderTextColor={colors.textDim} style={styles.input} /><Text style={styles.fieldLabel}>PRIMARY PRODUCT CATEGORY</Text><TextInput value={category} onChangeText={setCategory} placeholder="e.g. Phones and electronics" placeholderTextColor={colors.textDim} style={styles.input} /><Text style={styles.fieldLabel}>BUSINESS AREA (APPROXIMATE)</Text><TextInput value={area} onChangeText={setArea} placeholder="e.g. Nairobi, CBD" placeholderTextColor={colors.textDim} style={styles.input} /><Consent checked={identityConsent} onPress={() => setIdentityConsent(!identityConsent)} label="I consent to a purpose-specific identity and liveness check for seller verification." /><Consent checked={locationConsent} onPress={() => setLocationConsent(!locationConsent)} label="I consent to collect location evidence solely to verify this business." /><View style={styles.privateNotice}><Text style={styles.privateNoticeTitle}>Private evidence only</Text><Text style={styles.privateNoticeText}>Do not enter an ID number or upload documents in this local prototype. Production uploads use encrypted, scoped storage and audited review.</Text></View><Pressable disabled={!ready || loading} style={[styles.fullButton, (!ready || loading) && styles.buttonDisabled]} onPress={handleSubmit}><Text style={styles.fullButtonText}>{loading ? 'Saving...' : 'Save Level 2 checklist'}</Text></Pressable></View></ScrollView>;
}

function DocUploadRow({ label, uploaded, onPress }: { label: string; uploaded: boolean; onPress: () => void }) {
  return <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line }}>
    <Text style={{ color: colors.text, fontSize: 13, flex: 1 }}>{label}</Text>
    <Pressable onPress={onPress} style={{ paddingHorizontal: 12, paddingVertical: 6, backgroundColor: uploaded ? colors.emeraldSoft : colors.inkElevated, borderRadius: 8, borderWidth: 1, borderColor: uploaded ? colors.emerald : colors.lineStrong }}>
      <Text style={{ color: uploaded ? colors.emeraldLight : colors.textMuted, fontSize: 11, fontWeight: '800' }}>{uploaded ? '✓ Uploaded' : '+ Upload'}</Text>
    </Pressable>
  </View>;
}

function SellerLevel3Verification({ onBack, onComplete }: { onBack: () => void; onComplete: () => void }) {
  const [docs, setDocs] = useState({ incorp: false, kra: false, bank: false, directors: false });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [applicationId, setApplicationId] = useState('');

  const ready = docs.incorp && docs.kra && docs.bank && docs.directors;

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const res = await fetchMyBusiness();
      const businessId = res.data[0]?.id;
      if (!businessId) throw new Error('No draft business found.');

      const app = await submitVerification(businessId);
      setApplicationId(app.data.applicationId);
      setSubmitted(true);
    } catch (e) {
      alert('Failed to submit application: ' + (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleDevApprove = async () => {
    try {
      setLoading(true);
      await developmentApprove(applicationId);
      alert('Approved! You are now Level 3 verified.');
      onComplete();
    } catch (e) {
      alert('Failed to approve application');
    } finally {
      setLoading(false);
    }
  };

  const toggleDoc = (key: keyof typeof docs) => setDocs({ ...docs, [key]: !docs[key] });

  if (submitted) return <ScrollView contentContainerStyle={styles.sellerOnboardingScroll}><Pressable onPress={onComplete} style={styles.backText}><Text style={styles.backTextLabel}>‹  Back to profile</Text></Pressable><View style={styles.verificationSuccess}><Text style={styles.verificationSuccessIcon}>✓</Text><Text style={styles.onboardingTitle}>Application Submitted</Text><Text style={styles.authBody}>Your Level 3 application is under review. Our verification officers will review your documents within 48 hours.</Text></View><Pressable disabled={loading} style={[styles.fullButton, loading && styles.buttonDisabled, { backgroundColor: colors.warning, marginTop: 40 }]} onPress={handleDevApprove}><Text style={[styles.fullButtonText, { color: colors.white }]}>[DEV] Auto-Approve Application</Text></Pressable></ScrollView>;

  return <ScrollView contentContainerStyle={styles.sellerOnboardingScroll} keyboardShouldPersistTaps="handled">
    <Pressable onPress={onBack} style={styles.backText}><Text style={styles.backTextLabel}>‹  Back to draft</Text></Pressable>
    <Text style={styles.kicker}>LEVEL 3 · BUSINESS VERIFIED</Text>
    <Text style={styles.onboardingTitle}>Submit required documents.</Text>
    <Text style={styles.authBody}>To publish products and receive payouts, we need to verify your business registration and bank details.</Text>

    <View style={styles.verificationForm}>
      <Text style={styles.fieldLabel}>COMPANY DOCUMENTS</Text>

      <DocUploadRow label="Certificate of Incorporation" uploaded={docs.incorp} onPress={() => toggleDoc('incorp')} />
      <DocUploadRow label="KRA PIN Certificate (Company)" uploaded={docs.kra} onPress={() => toggleDoc('kra')} />
      <DocUploadRow label="Bank Statement (Last 3 months)" uploaded={docs.bank} onPress={() => toggleDoc('bank')} />
      <DocUploadRow label="Director IDs / CR12" uploaded={docs.directors} onPress={() => toggleDoc('directors')} />

      <View style={styles.privateNotice}>
        <Text style={styles.privateNoticeTitle}>Encrypted Storage</Text>
        <Text style={styles.privateNoticeText}>These documents are stored securely and only accessible by authorized verification officers. They are never public.</Text>
      </View>

      <Pressable disabled={!ready || loading} style={[styles.fullButton, (!ready || loading) && styles.buttonDisabled]} onPress={handleSubmit}>
        <Text style={styles.fullButtonText}>{loading ? 'Submitting...' : 'Submit Level 3 Application'}</Text>
      </Pressable>
    </View>
  </ScrollView>;
}

function Consent({ checked, onPress, label }: { checked: boolean; onPress: () => void; label: string }) { return <Pressable style={styles.consent} onPress={onPress}><View style={[styles.checkbox, checked && styles.checkboxChecked]}><Text style={styles.checkboxText}>{checked ? '✓' : ''}</Text></View><Text style={styles.consentText}>{label}</Text></Pressable>; }

function Level({ number, title, body, status, last = false }: { number: string; title: string; body: string; status: string; last?: boolean }) { const active = status === 'Complete' || status === 'Next'; return <View style={styles.level}><View style={styles.levelRail}><View style={[styles.levelDot, active && { backgroundColor: status === 'Complete' ? colors.emeraldLight : colors.gold }]}><Text style={styles.levelNumber}>{number}</Text></View>{!last && <View style={styles.levelLine} />}</View><View style={styles.levelCopy}><View style={styles.levelTitleRow}><Text style={styles.levelTitle}>{title}</Text><Text style={[styles.levelStatus, { color: status === 'Complete' ? colors.emeraldLight : status === 'Next' ? colors.gold : colors.textDim }]}>{status}</Text></View><Text style={styles.levelBody}>{body}</Text></View></View>; }

function DisputeInitiation({ orderId, onBack, onComplete }: { orderId: string; onBack: () => void; onComplete: () => void }) {
  const [reasonCode, setReasonCode] = useState('not_as_described');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (description.length < 10) { alert('Please provide more details.'); return; }
    try {
      setLoading(true);
      await openDispute(orderId, reasonCode, description);
      setSubmitted(true);
    } catch (e) {
      alert('Failed to submit dispute: ' + (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const reasonOptions = [
    { id: 'not_received', label: 'Item not received' },
    { id: 'damaged', label: 'Arrived damaged' },
    { id: 'not_as_described', label: 'Not as described' },
    { id: 'counterfeit', label: 'Counterfeit item' },
    { id: 'tampered', label: 'Package tampered' },
  ];

  if (submitted) return <ScrollView contentContainerStyle={styles.sellerOnboardingScroll}><Pressable onPress={onComplete} style={styles.backText}><Text style={styles.backTextLabel}>‹  Back to order</Text></Pressable><View style={styles.verificationSuccess}><Text style={styles.verificationSuccessIcon}>✓</Text><Text style={styles.onboardingTitle}>Dispute opened</Text><Text style={styles.authBody}>Your escrow payment is now safely frozen. The seller has 48 hours to respond to this dispute. You will be notified of the outcome.</Text></View></ScrollView>;

  return <ScrollView contentContainerStyle={styles.sellerOnboardingScroll} keyboardShouldPersistTaps="handled">
    <Pressable onPress={onBack} style={styles.backText}><Text style={styles.backTextLabel}>‹  Back to order</Text></Pressable>
    <Text style={styles.kicker}>BUYER PROTECTION</Text>
    <Text style={styles.onboardingTitle}>Report an issue</Text>
    <Text style={styles.authBody}>If your order didn't arrive as expected, you can freeze the escrow payment while we investigate.</Text>
    <View style={styles.verificationForm}>
      <Text style={styles.fieldLabel}>ISSUE TYPE</Text>
      <View style={{ gap: 8, marginTop: 4 }}>
        {reasonOptions.map(r => (
          <Pressable key={r.id} onPress={() => setReasonCode(r.id)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 6 }}>
            <View style={[styles.checkbox, reasonCode === r.id && styles.checkboxChecked, { borderRadius: 10 }]}><Text style={styles.checkboxText}>{reasonCode === r.id ? '✓' : ''}</Text></View>
            <Text style={{ color: colors.text, fontSize: 13 }}>{r.label}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.fieldLabel}>DESCRIPTION OF THE ISSUE</Text>
      <TextInput value={description} onChangeText={setDescription} placeholder="Please explain exactly what is wrong..." placeholderTextColor={colors.textDim} style={[styles.input, { height: 100, textAlignVertical: 'top', paddingTop: 14 }]} multiline numberOfLines={4} />
      <Text style={styles.fieldLabel}>EVIDENCE (PHOTOS)</Text>
      <Pressable style={[styles.input, { justifyContent: 'center', alignItems: 'center', borderStyle: 'dashed' }]}>
        <Text style={{ color: colors.emeraldLight, fontWeight: '800', fontSize: 13 }}>+ Upload Photo Evidence</Text>
      </Pressable>
      <View style={styles.privateNotice}>
        <Text style={[styles.privateNoticeTitle, { color: colors.warning }]}>Escrow Freeze Notice</Text>
        <Text style={styles.privateNoticeText}>Submitting this form immediately freezes the seller's payout. Abuse of the dispute system will impact your account standing.</Text>
      </View>
      <Pressable disabled={loading} style={[styles.fullButton, loading && styles.buttonDisabled, { backgroundColor: colors.warning }]} onPress={handleSubmit}>
        <Text style={[styles.fullButtonText, { color: colors.white }]}>{loading ? 'Submitting...' : 'Freeze Escrow & Open Dispute'}</Text>
      </Pressable>
    </View>
  </ScrollView>;
}

function SellerDashboard({ onBack, onAddProduct, business }: { onBack: () => void; onAddProduct: () => void; business: any }) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState<{ eligibleMinor: number; pendingMinor: number; settledMinor: number } | null>(null);
  const [payoutLoading, setPayoutLoading] = useState(false);

  const loadBalance = () => {
    fetchSellerBalance().then(res => setBalance(res.data)).catch(e => console.log(e));
  };

  useEffect(() => {
    loadBalance();
    fetchMyProducts().then(res => {
      setProducts(res.data);
      setLoading(false);
    }).catch(e => {
      console.log(e);
      setLoading(false);
    });
  }, []);

  const handleSweepPayouts = async () => {
    try {
      setPayoutLoading(true);
      await processPayouts();
      alert('Payout sweep successfully processed!');
      loadBalance();
    } catch (e) {
      alert('Failed to process payouts: ' + (e as Error).message);
    } finally {
      setPayoutLoading(false);
    }
  };

  return <ScrollView contentContainerStyle={styles.sellerOnboardingScroll}>
    <Pressable onPress={onBack} style={styles.backText}><Text style={styles.backTextLabel}>‹  Back to profile</Text></Pressable>
    <View style={styles.profileHero}>
      <View style={[styles.profileAvatar, { backgroundColor: colors.emerald, borderRadius: 12 }]}><Text style={styles.profileAvatarText}>{(business?.trading_name || 'B')[0]}</Text></View>
      <View><Text style={styles.display}>{business?.trading_name || 'Your Business'}</Text><Tag>{`Level ${business?.current_trust_level || 3} Verified`}</Tag></View>
    </View>
    <View style={styles.profileStats}>
      <Metric value={String(products.length)} label="Products" />
      <Metric value={String(business?.trust_score ?? 50)} label="Trust Score" />
    </View>

    <View style={{ backgroundColor: colors.inkElevated, borderRadius: 12, padding: 16, marginTop: 16 }}>
      <Text style={{ fontSize: 13, fontWeight: '800', color: colors.emerald, letterSpacing: 1 }}>ESCROW & PAYOUTS</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 10, color: colors.textMuted }}>Pending (Escrow)</Text>
          <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 4 }}>{formatKES(balance?.pendingMinor ? balance.pendingMinor / 100 : 0)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 10, color: colors.textMuted }}>Eligible for Payout</Text>
          <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 4 }}>{formatKES(balance?.eligibleMinor ? balance.eligibleMinor / 100 : 0)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 10, color: colors.textMuted }}>Paid Out</Text>
          <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 4 }}>{formatKES(balance?.settledMinor ? balance.settledMinor / 100 : 0)}</Text>
        </View>
      </View>
      <Pressable
        disabled={payoutLoading || !balance?.eligibleMinor}
        style={({ pressed }) => [{
          backgroundColor: balance?.eligibleMinor ? colors.emerald : colors.inkElevated,
          padding: 12,
          borderRadius: 8,
          alignItems: 'center',
          marginTop: 16,
          borderWidth: 1,
          borderColor: balance?.eligibleMinor ? 'transparent' : colors.line,
          opacity: pressed || payoutLoading ? 0.7 : 1
        }]}
        onPress={handleSweepPayouts}
      >
        <Text style={{ color: balance?.eligibleMinor ? '#fff' : colors.textMuted, fontSize: 13, fontWeight: '800' }}>
          {payoutLoading ? 'Processing...' : 'Run Payout Sweep'}
        </Text>
      </Pressable>
    </View>

    <Pressable style={[styles.fullButton, { marginTop: 16 }]} onPress={onAddProduct}>
      <Text style={styles.fullButtonText}>+ Add New Product</Text>
    </Pressable>
    <Text style={[styles.kicker, { marginTop: 32 }]}>YOUR PRODUCTS</Text>
    {loading ? <Text style={{ color: colors.textMuted, marginTop: 16 }}>Loading...</Text> : products.length === 0 ? <Text style={{ color: colors.textMuted, marginTop: 16 }}>No products yet. Add one to get started.</Text> : (
      products.map(p => (
        <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: colors.inkElevated, borderRadius: 12, marginTop: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.orderTitle} numberOfLines={1}>{p.title}</Text>
            <Text style={styles.orderPrice}>{formatKES(p.priceMinor)}</Text>
          </View>
          <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: p.status === 'published' ? colors.emeraldSoft : colors.inkElevated, borderWidth: 1, borderColor: p.status === 'published' ? colors.emerald : colors.line }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: p.status === 'published' ? colors.emeraldLight : colors.textMuted }}>{p.status.toUpperCase()}</Text>
          </View>
        </View>
      ))
    )}
  </ScrollView>;
}

function AddProduct({ onBack, onComplete, business }: { onBack: () => void; onComplete: () => void; business: any }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [categorySlug, setCategorySlug] = useState('electronics');
  const [loading, setLoading] = useState(false);

  const ready = title.length >= 3 && description.length >= 20 && price.length > 0;

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const res = await createProductDraft(business.id, title, description, categorySlug, parseInt(price, 10), parseInt(stock, 10));
      await publishProduct(res.data.id);
      alert('Product published successfully!');
      onComplete();
    } catch (e) {
      alert('Failed to list product: ' + (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return <ScrollView contentContainerStyle={styles.sellerOnboardingScroll} keyboardShouldPersistTaps="handled">
    <Pressable onPress={onBack} style={styles.backText}><Text style={styles.backTextLabel}>‹  Back to dashboard</Text></Pressable>
    <Text style={styles.kicker}>CATALOG</Text>
    <Text style={styles.onboardingTitle}>Add a new product.</Text>
    <View style={styles.verificationForm}>
      <Text style={styles.fieldLabel}>PRODUCT TITLE (MIN 3 CHARS)</Text>
      <TextInput value={title} onChangeText={setTitle} placeholder="e.g. Samsung Galaxy S23" placeholderTextColor={colors.textDim} style={styles.input} />

      <Text style={styles.fieldLabel}>PRICE (KSH)</Text>
      <TextInput value={price} onChangeText={setPrice} placeholder="e.g. 85000" placeholderTextColor={colors.textDim} style={styles.input} keyboardType="numeric" />

      <Text style={styles.fieldLabel}>STOCK QUANTITY</Text>
      <TextInput value={stock} onChangeText={setStock} placeholder="e.g. 10" placeholderTextColor={colors.textDim} style={styles.input} keyboardType="numeric" />

      <Text style={styles.fieldLabel}>CATEGORY</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {['electronics', 'fashion', 'home', 'beauty', 'motors'].map(slug => (
          <Pressable key={slug} onPress={() => setCategorySlug(slug)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: categorySlug === slug ? colors.emerald : colors.line, backgroundColor: categorySlug === slug ? colors.emerald : 'transparent' }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: categorySlug === slug ? colors.white : colors.textMuted }}>{slug.toUpperCase()}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.fieldLabel}>DESCRIPTION (MIN 20 CHARS)</Text>
      <TextInput value={description} onChangeText={setDescription} placeholder="Describe the product details..." placeholderTextColor={colors.textDim} style={[styles.input, { height: 100, textAlignVertical: 'top' }]} multiline />

      <DocUploadRow label="Product Photo (Placeholder)" uploaded={true} onPress={() => {}} />

      <Pressable disabled={!ready || loading} style={[styles.fullButton, (!ready || loading) && styles.buttonDisabled]} onPress={handleSubmit}>
        <Text style={styles.fullButtonText}>{loading ? 'Publishing...' : 'Publish Product'}</Text>
      </Pressable>
    </View>
  </ScrollView>;
}

type ScreenType = { kind: 'tabs'; tab: Tab } | { kind: 'product'; product: Product } | { kind: 'passport'; product: Product } | { kind: 'seller-onboarding' } | { kind: 'seller-verification' } | { kind: 'dispute-initiation'; orderId: string } | { kind: 'seller-level-3' };

export default function App() {
  const { width } = useWindowDimensions();
  const contentWidth = width >= 1180 ? 1120 : width >= 760 ? 820 : 600;
  const [screen, setScreen] = useState<Screen>({ kind: 'tabs', tab: 'home' });
  const [cart, setCart] = useState<Product[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [dynamicProducts, setDynamicProducts] = useState<Product[]>(mockProducts);
  const [orders, setOrders] = useState<any[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [business, setBusiness] = useState<any>(null);
  const [authWallOpen, setAuthWallOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | null>(null);

  useEffect(() => {
    getPreference('has_seen_onboarding').then((value) => setHasSeenOnboarding(value === 'true')).catch(() => setHasSeenOnboarding(false));
    fetchProducts().then((res) => {
      const mapped = res.data.map((p: any, index: number) => {
        const fallback = mockProducts[index % mockProducts.length];
        return {
          id: p.id,
          title: p.title,
          price: p.priceMinor,
          description: p.description,
          seller: p.businessId === '00000000-0000-0000-0000-000000000001' ? mockProducts[0].seller : (fallback.seller),
          sellerLevel: fallback.sellerLevel,
          trustScore: p.trustScore ?? fallback.trustScore,
          rating: fallback.rating,
          reviewCount: fallback.reviewCount,
          image: fallback.image,
          delivery: fallback.delivery,
          deliveryConfidence: fallback.deliveryConfidence,
          completedOrders: fallback.completedOrders,
          disputeRate: fallback.disputeRate,
        };
      });
      setDynamicProducts(mapped);
    }).catch(e => console.log(e));
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchOrders().then(res => setOrders(res.data)).catch(e => console.log(e));
    fetchProfile().then(res => setUserProfile(res.data.user)).catch(e => console.log(e));
    fetchMyBusiness().then(res => setBusiness(res.data[0])).catch(e => console.log(e));
  }, [isAuthenticated]);

  const openAuth = (mode: 'signin' | 'signup' = 'signin') => { setAuthMode(mode); setAuthWallOpen(true); };
  const requireAuth = (callback: () => void) => {
    if (isAuthenticated) callback();
    else openAuth('signin');
  };

  const activeTab = screen.kind === 'tabs' ? screen.tab : undefined;
  const addToCart = (product: Product) => { setCart((items) => [...items, product]); setScreen({ kind: 'tabs', tab: 'cart' }); };
  const checkout = async () => requireAuth(async () => {
    try {
      await createCheckout(cart.map(p => ({ productId: p.id, quantity: 1 })));
      setCart([]);
      fetchOrders().then(res => setOrders(res.data)).catch(console.log);
      setScreen({ kind: 'tabs', tab: 'orders' });
    } catch (e) {
      alert('Checkout failed: ' + (e as Error).message);
    }
  });

  const handleStart = () => {
    setHasSeenOnboarding(true);
    void setPreference('has_seen_onboarding', 'true');
  };

  const cartTotal = useMemo(() => cart.reduce((sum, product) => sum + product.price, 0), [cart]);

  if (hasSeenOnboarding === null) return <View style={styles.safe} />;
  if (hasSeenOnboarding === false) return <SafeAreaView style={styles.safe}><StatusBar style="light" /><View style={{ flex: 1, width: '100%', maxWidth: contentWidth, alignSelf: 'center' }}><WelcomeScreen onStart={handleStart} /></View></SafeAreaView>;
  const orderItems = orders.length > 0 && orders[0].items ? orders[0].items.map((oi: any) => ({ ...mockProducts[0], title: oi.title, price: oi.unitPriceMinor })) : [];
  const orderTotal = orders.length > 0 ? Number(orders[0].totalMinor) : 0;
  const openOrdersCount = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').length;
  const refreshOrders = () => { fetchOrders().then(res => setOrders(res.data)).catch(console.log); };

  const content = authWallOpen ? <AuthScreen initialMode={authMode} onComplete={() => { setIsAuthenticated(true); setAuthWallOpen(false); }} onClose={() => setAuthWallOpen(false)} /> : screen.kind === 'dispute-initiation' ? <DisputeInitiation orderId={screen.orderId} onBack={() => setScreen({ kind: 'tabs', tab: 'orders' })} onComplete={() => { refreshOrders(); setScreen({ kind: 'tabs', tab: 'orders' }); }} /> : screen.kind === 'product' ? <ProductDetail product={screen.product} onBack={() => setScreen({ kind: 'tabs', tab: 'home' })} onPassport={() => setScreen({ kind: 'passport', product: screen.product })} onAdd={() => addToCart(screen.product)} /> : screen.kind === 'passport' ? <Passport product={screen.product} onBack={() => setScreen({ kind: 'product', product: screen.product })} /> : screen.kind === 'seller-onboarding' ? <SellerOnboarding onBack={() => setScreen({ kind: 'tabs', tab: 'profile' })} onStartVerification={() => setScreen({ kind: 'seller-verification' })} /> : screen.kind === 'seller-verification' ? <SellerVerification onBack={() => setScreen({ kind: 'seller-onboarding' })} onProceed={() => setScreen({ kind: 'seller-level-3' })} /> : screen.kind === 'seller-level-3' ? <SellerLevel3Verification onBack={() => setScreen({ kind: 'seller-verification' })} onComplete={() => { fetchMyBusiness().then(res => setBusiness(res.data[0])).catch(e => console.log(e)); setScreen({ kind: 'tabs', tab: 'profile' }); }} /> : screen.kind === 'seller-dashboard' ? <SellerDashboard onBack={() => setScreen({ kind: 'tabs', tab: 'profile' })} onAddProduct={() => setScreen({ kind: 'add-product' })} business={business} /> : screen.kind === 'add-product' ? <AddProduct onBack={() => setScreen({ kind: 'seller-dashboard' })} onComplete={() => setScreen({ kind: 'seller-dashboard' })} business={business} /> : activeTab === 'home' ? <Home onOpen={(product) => setScreen({ kind: 'product', product })} onAdd={addToCart} dynamicProducts={dynamicProducts} /> : activeTab === 'cart' ? <Cart items={cart} total={cartTotal} onContinue={() => setScreen({ kind: 'tabs', tab: 'home' })} onCheckout={checkout} /> : activeTab === 'orders' ? (isAuthenticated ? <Orders items={orderItems} total={orderTotal} orderId={orders[0]?.id} status={orders[0]?.status} onShop={() => setScreen({ kind: 'tabs', tab: 'home' })} onStatusChange={refreshOrders} onDispute={() => setScreen({ kind: 'dispute-initiation', orderId: orders[0]?.id })} /> : <PlaceholderTab symbol="◌" title="Your Orders" body="Sign in to view your protected orders and escrow history." actionText="Sign in or create account" onAction={() => openAuth('signin')} />) : activeTab === 'profile' ? (isAuthenticated ? <Profile userProfile={userProfile} openOrders={openOrdersCount} business={business} onSignOut={() => setIsAuthenticated(false)} onSellerOnboarding={() => setScreen({ kind: 'seller-onboarding' })} onSellerDashboard={() => setScreen({ kind: 'seller-dashboard' })} /> : <PlaceholderTab symbol="◉" title="Your Profile" body="Sign in to manage your account or start your seller journey." actionText="Sign in or create account" onAction={() => openAuth('signup')} />) : activeTab === 'search' ? <Search onOpen={(product) => setScreen({ kind: 'product', product })} onAdd={addToCart} /> : null;
  return <SafeAreaView style={styles.safe}><StatusBar style="light" /><View style={{ flex: 1, width: '100%', maxWidth: contentWidth, alignSelf: 'center' }}>{content}{!authWallOpen && screen.kind === 'tabs' && <Tabs active={activeTab!} cartCount={cart.length} onChange={(tab) => setScreen({ kind: 'tabs', tab })} />}</View></SafeAreaView>;
}

function Cart({ items, total, onContinue, onCheckout }: { items: Product[]; total: number; onContinue: () => void; onCheckout: () => void }) { return <View style={styles.cart}><Text style={styles.display}>Your cart</Text><Text style={styles.cartSub}>Every eligible order is protected by escrow.</Text>{items.length === 0 ? <View style={styles.empty}><Text style={styles.placeholderSymbol}>🛍</Text><Text style={styles.emptyTitle}>Your cart is waiting</Text><Text style={styles.placeholderText}>Browse verified deals and add an item when you are ready.</Text><Pressable style={styles.secondaryButton} onPress={onContinue}><Text style={styles.secondaryButtonText}>Browse verified deals</Text></Pressable></View> : <><ScrollView style={{ marginTop: 18 }}>{items.map((item, index) => <View key={`${item.id}-${index}`} style={styles.cartItem}><Image source={{ uri: item.image }} style={styles.cartImage} /><View style={{ flex: 1 }}><Text style={styles.cartItemTitle}>{item.title}</Text><Text style={styles.cartItemSeller}>{item.seller}</Text><Text style={styles.price}>{formatKES(item.price)}</Text></View></View>)}</ScrollView><View style={styles.cartSummary}><Text style={styles.cartSummaryLabel}>Escrow-protected total</Text><Text style={styles.total}>{formatKES(total)}</Text><Pressable style={styles.buyButton} onPress={onCheckout}><Text style={styles.buyButtonText}>Continue to checkout</Text></Pressable></View></>}</View>; }
function Tabs({ active, cartCount, onChange }: { active: Tab; cartCount: number; onChange: (tab: Tab) => void }) { const tabs: [Tab, string, string][] = [['home', '⌂', 'Home'], ['search', '⌕', 'Search'], ['cart', '▣', 'Cart'], ['orders', '◌', 'Orders'], ['profile', '◉', 'Profile']]; return <View style={styles.tabs}>{tabs.map(([tab, icon, label]) => <Pressable key={tab} onPress={() => onChange(tab)} style={styles.tab}><View>{tab === 'cart' && cartCount > 0 && <View style={styles.tabBadge}><Text style={styles.tabBadgeText}>{cartCount}</Text></View>}<Text style={[styles.tabIcon, active === tab && styles.tabActive]}>{icon}</Text></View><Text style={[styles.tabLabel, active === tab && styles.tabActive]}>{label}</Text></Pressable>)}</View>; }

const styles: Record<string, any> = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ink },
  scroll: { padding: spacing.md, paddingBottom: 30 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 7, marginBottom: 20 },
  kicker: { color: colors.emeraldLight, fontSize: 10, fontWeight: '800', letterSpacing: 1.1 },
  display: { color: colors.text, fontSize: 27, lineHeight: 33, fontWeight: '800' },
  avatar: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.emerald, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontSize: 16, fontWeight: '800' },
  trustBanner: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 14, borderRadius: radius.lg, backgroundColor: colors.inkCard, borderWidth: 1, borderColor: 'rgba(90,176,124,0.3)' },
  shield: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.goldSoft },
  shieldText: { color: colors.gold, fontSize: 18 }, trustCopy: { flex: 1 }, trustTitle: { color: colors.text, fontSize: 13, fontWeight: '800' }, trustSub: { color: colors.textMuted, fontSize: 11.5, lineHeight: 16, marginTop: 3 }, arrow: { color: colors.gold, fontSize: 26 },
  section: { marginTop: 25 }, sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }, sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '800' }, seeAll: { color: colors.emeraldLight, fontSize: 11.5, fontWeight: '800' },
  categoryRow: { gap: 12, paddingRight: 16 }, category: { alignItems: 'center', width: 60 }, categoryIcon: { width: 53, height: 53, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.inkCard, borderWidth: 1, borderColor: colors.line }, emoji: { fontSize: 22 }, categoryLabel: { color: colors.textMuted, fontSize: 10.5, textAlign: 'center', marginTop: 6 },
  horizontalCards: { gap: 12, paddingRight: 16 }, productCard: { width: 178, overflow: 'hidden', borderRadius: radius.lg, backgroundColor: colors.inkCard, borderWidth: 1, borderColor: colors.line }, pressed: { opacity: 0.8 }, productImageWrap: { height: 155, backgroundColor: colors.inkElevated }, productImage: { height: '100%', width: '100%' }, discount: { position: 'absolute', top: 9, left: 9, backgroundColor: colors.gold, paddingHorizontal: 7, paddingVertical: 4, borderRadius: 8 }, discountText: { color: colors.ink, fontSize: 10, fontWeight: '800' }, heart: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(6,20,12,0.7)', height: 27, width: 27, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, productBody: { padding: 11 }, cardSeller: { flexDirection: 'row', alignItems: 'center', gap: 5 }, cardSellerText: { color: colors.emeraldLight, fontWeight: '700', fontSize: 10.5, maxWidth: 125 }, verified: { color: colors.emeraldLight, fontSize: 10 }, productTitle: { color: colors.text, fontSize: 13, fontWeight: '700', lineHeight: 18, marginTop: 5, minHeight: 36 }, rating: { color: colors.gold, fontSize: 11, marginTop: 5 }, reviewCount: { color: colors.textDim }, priceLine: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 7 }, price: { color: colors.gold, fontSize: 14, fontWeight: '800' }, compareAt: { color: colors.textDim, fontSize: 10, textDecorationLine: 'line-through' }, cardFoot: { marginTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, add: { height: 26, width: 26, borderRadius: 9, backgroundColor: colors.emerald, alignItems: 'center', justifyContent: 'center' }, addText: { color: colors.white, fontWeight: '800', fontSize: 17 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 7, paddingVertical: 4, borderRadius: 99, alignSelf: 'flex-start' }, tagDot: { width: 5, height: 5, borderRadius: 99 }, tagText: { fontSize: 9.5, fontWeight: '800' },
  sellerCard: { width: 245, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.inkCard, borderWidth: 1, borderColor: colors.line }, sellerCover: { width: '100%', height: 84 }, coverShade: { position: 'absolute', top: 0, right: 0, left: 0, height: 84, backgroundColor: 'rgba(0,0,0,0.32)' }, sellerLogo: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.emerald, borderWidth: 2, borderColor: colors.inkCard }, sellerLogoText: { color: colors.white, fontWeight: '800', fontSize: 16 }, sellerBody: { padding: 12, paddingTop: 0 }, sellerTop: { flexDirection: 'row', alignItems: 'flex-end', marginTop: -20 }, sellerName: { color: colors.text, fontSize: 13, fontWeight: '800' }, sellerMeta: { color: colors.textMuted, fontSize: 10.5, lineHeight: 15, marginTop: 8 },
  howCard: { backgroundColor: colors.emerald, borderRadius: radius.xl, padding: 20, marginTop: 28, overflow: 'hidden' }, howKicker: { color: colors.gold, fontWeight: '800', fontSize: 10, letterSpacing: 1 }, howTitle: { color: colors.white, fontSize: 23, lineHeight: 29, fontWeight: '800', marginTop: 8 }, howSub: { color: 'rgba(255,255,255,0.78)', fontSize: 12, lineHeight: 18, marginTop: 8, maxWidth: 280 }, goldButton: { backgroundColor: colors.gold, borderRadius: radius.md, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 10, marginTop: 15 }, goldButtonText: { color: colors.ink, fontSize: 11, fontWeight: '800' },
  hero: { height: 318, backgroundColor: colors.inkElevated }, heroImage: { width: '100%', height: '100%' }, heroControls: { position: 'absolute', top: 16, right: 16, left: 16, flexDirection: 'row', justifyContent: 'space-between' }, heroRight: { flexDirection: 'row', gap: 8 }, iconButton: { height: 38, width: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(6,20,12,0.8)' }, iconText: { color: colors.white, fontSize: 25 }, detailBody: { padding: spacing.md }, sellerDetail: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radius.md, backgroundColor: colors.inkCard, borderWidth: 1, borderColor: colors.line }, nameLine: { flexDirection: 'row', alignItems: 'center', gap: 5 }, detailTitle: { color: colors.text, fontSize: 23, lineHeight: 30, fontWeight: '800', marginTop: 18 }, detailPriceLine: { flexDirection: 'row', alignItems: 'baseline', gap: 9, marginTop: 9 }, detailPrice: { color: colors.gold, fontSize: 22, fontWeight: '800' }, detailMeta: { color: colors.textMuted, fontSize: 11.5, marginTop: 7 }, protectionCard: { marginTop: 18, padding: 13, borderRadius: radius.md, backgroundColor: colors.inkCard, borderWidth: 1, borderColor: colors.line, gap: 12 }, protection: { flexDirection: 'row', gap: 10, alignItems: 'center' }, protectionIcon: { width: 31, height: 31, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, protectionSymbol: { fontWeight: '800', fontSize: 15 }, protectionTitle: { color: colors.text, fontSize: 11.5, fontWeight: '800' }, protectionText: { color: colors.textMuted, fontSize: 10.5, lineHeight: 15, marginTop: 1 }, advisor: { marginTop: 15, padding: 15, borderRadius: radius.md, backgroundColor: colors.goldSoft, borderWidth: 1, borderColor: 'rgba(232,179,61,0.28)' }, advisorKicker: { color: colors.gold, fontSize: 10, letterSpacing: 1, fontWeight: '800' }, advisorTitle: { color: colors.text, fontSize: 13, lineHeight: 19, fontWeight: '800', marginTop: 6 }, advisorSub: { color: colors.textMuted, fontSize: 11.5, lineHeight: 17, marginTop: 5 }, advisorAction: { color: colors.gold, fontSize: 11, fontWeight: '800', marginTop: 10 }, detailSection: { marginTop: 22 }, bodyText: { color: colors.textMuted, fontSize: 12.5, lineHeight: 19, marginTop: 7 }, quantity: { flexDirection: 'row', gap: 13, alignItems: 'center', marginTop: 10 }, qtyButton: { height: 32, width: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.inkCardHigh }, qtyText: { color: colors.text, fontWeight: '800', fontSize: 16 }, qtyValue: { color: colors.text, minWidth: 22, textAlign: 'center', fontWeight: '800' }, buyBar: { position: 'absolute', bottom: 0, right: 0, left: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, backgroundColor: colors.inkElevated, borderTopWidth: 1, borderTopColor: colors.line }, totalLabel: { color: colors.textDim, fontSize: 9.5, fontWeight: '800' }, total: { color: colors.text, fontSize: 17, fontWeight: '800', marginTop: 2 }, buyButton: { backgroundColor: colors.gold, borderRadius: radius.md, paddingHorizontal: 16, minHeight: 45, alignItems: 'center', justifyContent: 'center' }, buyButtonText: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  backText: { alignSelf: 'flex-start', paddingVertical: 8, marginBottom: 16 }, backTextLabel: { color: colors.emeraldLight, fontWeight: '800', fontSize: 12 }, passportHero: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, padding: 16, backgroundColor: colors.inkCard, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line }, passportName: { color: colors.text, fontSize: 18, fontWeight: '800' }, passportSub: { color: colors.textMuted, fontSize: 11, marginTop: 6 }, passportIntro: { color: colors.textMuted, fontSize: 12, lineHeight: 18, marginTop: 15 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 15 }, metric: { width: '48%', padding: 11, backgroundColor: colors.inkCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line }, metricValue: { color: colors.gold, fontSize: 15, fontWeight: '800' }, metricLabel: { color: colors.textMuted, fontSize: 10, marginTop: 3 }, passportCard: { marginTop: 16, padding: 15, backgroundColor: colors.inkCard, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line }, cardHeading: { color: colors.text, fontSize: 14, fontWeight: '800', marginBottom: 13 }, timelineItem: { flexDirection: 'row', minHeight: 66 }, timelineRail: { width: 24, alignItems: 'center' }, timelineDot: { width: 10, height: 10, borderRadius: 10, backgroundColor: colors.emeraldLight, marginTop: 4 }, timelineLine: { width: 2, flex: 1, backgroundColor: colors.lineStrong, marginVertical: 4 }, timelineCopy: { flex: 1, paddingBottom: 10 }, timelineDate: { color: colors.textDim, fontSize: 10 }, timelineTitle: { color: colors.text, fontSize: 12, fontWeight: '800', marginTop: 2 }, timelineText: { color: colors.textMuted, fontSize: 10.5, lineHeight: 15, marginTop: 3 }, disclaimer: { marginTop: 15, padding: 14, borderRadius: radius.md, backgroundColor: colors.inkCardHigh }, disclaimerTitle: { color: colors.text, fontSize: 12, fontWeight: '800' }, disclaimerText: { color: colors.textMuted, fontSize: 10.5, lineHeight: 16, marginTop: 4 },
  placeholder: { flex: 1, padding: 25, alignItems: 'center', justifyContent: 'center' }, placeholderSymbol: { fontSize: 35, color: colors.gold, marginBottom: 12 }, placeholderText: { color: colors.textMuted, textAlign: 'center', fontSize: 12.5, lineHeight: 18, marginTop: 8, maxWidth: 260 }, cart: { flex: 1, padding: spacing.md, paddingBottom: 90 }, cartSub: { color: colors.textMuted, fontSize: 12, marginTop: 5 }, empty: { flex: 1, alignItems: 'center', justifyContent: 'center' }, emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '800' }, secondaryButton: { borderWidth: 1, borderColor: colors.emeraldLight, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 11, marginTop: 18 }, secondaryButtonText: { color: colors.emeraldLight, fontSize: 12, fontWeight: '800' }, cartItem: { flexDirection: 'row', gap: 11, padding: 10, marginBottom: 9, backgroundColor: colors.inkCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line }, cartImage: { width: 54, height: 54, borderRadius: 10 }, cartItemTitle: { color: colors.text, fontSize: 12.5, fontWeight: '800' }, cartItemSeller: { color: colors.textMuted, fontSize: 10.5, marginVertical: 4 }, cartSummary: { padding: 14, backgroundColor: colors.inkCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line }, cartSummaryLabel: { color: colors.textMuted, fontSize: 11 },
  tabs: { height: 66, flexDirection: 'row', justifyContent: 'space-around', paddingTop: 8, backgroundColor: colors.inkElevated, borderTopWidth: 1, borderTopColor: colors.line }, tab: { alignItems: 'center', minWidth: 48 }, tabIcon: { color: colors.textDim, fontSize: 18, lineHeight: 22 }, tabLabel: { color: colors.textDim, fontSize: 9.5, marginTop: 2, fontWeight: '700' }, tabActive: { color: colors.gold }, tabBadge: { position: 'absolute', right: -9, top: -6, zIndex: 1, height: 15, minWidth: 15, borderRadius: 8, paddingHorizontal: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.gold }, tabBadgeText: { color: colors.ink, fontSize: 9, fontWeight: '800' },
  ordersScroll: { padding: spacing.md, paddingBottom: 34 }, orderId: { color: colors.emeraldLight, fontSize: 10, fontWeight: '800', letterSpacing: 0.8, marginTop: 5 }, orderHero: { flexDirection: 'row', gap: 12, padding: 12, marginTop: 17, backgroundColor: colors.inkCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line }, orderImage: { height: 72, width: 72, borderRadius: 11 }, orderTitle: { color: colors.text, fontSize: 13, lineHeight: 18, fontWeight: '800' }, orderSeller: { color: colors.textMuted, fontSize: 10.5, marginTop: 5 }, orderPrice: { color: colors.gold, fontSize: 14, fontWeight: '800', marginTop: 7 }, escrowStatus: { flexDirection: 'row', gap: 10, alignItems: 'center', padding: 14, marginTop: 13, backgroundColor: colors.goldSoft, borderWidth: 1, borderColor: 'rgba(232,179,61,0.26)', borderRadius: radius.md }, escrowIcon: { width: 35, height: 35, borderRadius: 12, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }, escrowIconText: { color: colors.ink, fontSize: 17 }, escrowTitle: { color: colors.text, fontSize: 12.5, fontWeight: '800' }, escrowText: { color: colors.textMuted, fontSize: 10.5, lineHeight: 15, marginTop: 3 }, deliveryCard: { padding: 15, marginTop: 15, backgroundColor: colors.inkCard, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg }, deliveryHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 }, deliveryWindow: { color: colors.gold, fontSize: 12, fontWeight: '800', marginTop: 4 }, deliveryHint: { color: colors.textMuted, fontSize: 10.5, lineHeight: 15, marginTop: 8, marginBottom: 14 }, orderStep: { flexDirection: 'row', minHeight: 64 }, orderStepRail: { width: 25, alignItems: 'center' }, orderStepDot: { width: 17, height: 17, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.inkCardHigh, borderWidth: 1, borderColor: colors.lineStrong }, orderStepComplete: { backgroundColor: colors.emerald, borderColor: colors.emerald }, orderStepActive: { backgroundColor: colors.goldSoft, borderColor: colors.gold }, orderStepSymbol: { color: colors.white, fontWeight: '800', lineHeight: 14 }, orderStepLine: { width: 2, flex: 1, backgroundColor: colors.lineStrong, marginVertical: 3 }, orderStepCopy: { flex: 1, paddingBottom: 9 }, orderStepTitle: { color: colors.text, fontSize: 11.5, fontWeight: '800' }, orderStepText: { color: colors.textMuted, fontSize: 10.5, lineHeight: 15, marginTop: 3 }, issueButton: { alignSelf: 'center', padding: 12, marginTop: 4 }, issueButtonText: { color: colors.warning, fontSize: 11.5, fontWeight: '800' }, issuePanel: { padding: 13, borderRadius: radius.md, backgroundColor: 'rgba(245,166,35,0.12)', borderWidth: 1, borderColor: 'rgba(245,166,35,0.25)' }, issuePanelTitle: { color: colors.warning, fontSize: 12, fontWeight: '800' }, issuePanelText: { color: colors.textMuted, fontSize: 10.5, lineHeight: 16, marginTop: 4 }, receivedNotice: { padding: 14, borderRadius: radius.md, backgroundColor: colors.emeraldSoft, borderWidth: 1, borderColor: 'rgba(90,176,124,0.28)', marginTop: 18 }, receivedNoticeTitle: { color: colors.emeraldLight, fontSize: 13, fontWeight: '800' }, receivedNoticeText: { color: colors.textMuted, fontSize: 10.5, lineHeight: 16, marginTop: 4 },
  verificationProgress: { marginTop: 18, padding: 14, borderRadius: radius.md, backgroundColor: colors.inkCard, borderWidth: 1, borderColor: colors.line }, progressHeading: { flexDirection: 'row', justifyContent: 'space-between' }, progressValue: { color: colors.gold, fontSize: 13, fontWeight: '800' }, progressTrack: { height: 7, backgroundColor: colors.inkCardHigh, borderRadius: 8, overflow: 'hidden', marginTop: 10 }, progressFill: { height: '100%', backgroundColor: colors.emeraldLight, borderRadius: 8 }, progressHint: { color: colors.textMuted, fontSize: 10.5, lineHeight: 15, marginTop: 9 }, verificationForm: { marginTop: 15, padding: 15, borderRadius: radius.lg, backgroundColor: colors.inkCard, borderWidth: 1, borderColor: colors.line }, consent: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', marginTop: 14 }, checkbox: { height: 19, width: 19, borderRadius: 6, borderWidth: 1, borderColor: colors.lineStrong, alignItems: 'center', justifyContent: 'center' }, checkboxChecked: { backgroundColor: colors.emerald, borderColor: colors.emerald }, checkboxText: { color: colors.white, fontSize: 12, fontWeight: '800' }, consentText: { flex: 1, color: colors.textMuted, fontSize: 11, lineHeight: 16 }, privateNotice: { padding: 12, marginTop: 15, borderRadius: radius.md, backgroundColor: colors.goldSoft }, privateNoticeTitle: { color: colors.gold, fontSize: 11.5, fontWeight: '800' }, privateNoticeText: { color: colors.textMuted, fontSize: 10.5, lineHeight: 15, marginTop: 4 }, verificationSuccess: { padding: 18, borderRadius: radius.lg, backgroundColor: colors.inkCard, borderWidth: 1, borderColor: colors.line }, verificationSuccessIcon: { height: 42, width: 42, borderRadius: 15, textAlign: 'center', textAlignVertical: 'center', overflow: 'hidden', color: colors.ink, backgroundColor: colors.emeraldLight, fontSize: 23, fontWeight: '800', marginBottom: 16 }, nextSteps: { marginTop: 20, padding: 14, borderRadius: radius.md, backgroundColor: colors.inkElevated }, nextStep: { color: colors.textMuted, fontSize: 11.5, lineHeight: 21 },
  authScroll: { flexGrow: 1, padding: 24, justifyContent: 'center' }, authBrand: { alignItems: 'center', marginBottom: 30 }, authMark: { width: 68, height: 68, borderRadius: 24, backgroundColor: colors.goldSoft, borderWidth: 1, borderColor: 'rgba(232,179,61,0.35)', alignItems: 'center', justifyContent: 'center' }, authMarkText: { color: colors.gold, fontSize: 34 }, authName: { color: colors.text, fontSize: 25, fontWeight: '800', marginTop: 13 }, authTagline: { color: colors.textMuted, fontSize: 12.5, marginTop: 4 }, authCard: { backgroundColor: colors.inkCard, borderWidth: 1, borderColor: colors.line, borderRadius: radius.xl, padding: 18 }, authTitle: { color: colors.text, fontSize: 20, fontWeight: '800' }, authBody: { color: colors.textMuted, fontSize: 13, lineHeight: 20, marginTop: 7 }, fieldLabel: { color: colors.textDim, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.8, marginTop: 20, marginBottom: 7 }, input: { height: 52, borderRadius: radius.md, paddingHorizontal: 14, backgroundColor: colors.inkElevated, borderWidth: 1, borderColor: colors.lineStrong, color: colors.text, fontWeight: '700', fontSize: 16 }, otpInput: { letterSpacing: 7, textAlign: 'center', fontSize: 20 }, safeNote: { flexDirection: 'row', gap: 8, borderRadius: radius.sm, backgroundColor: colors.goldSoft, padding: 11, marginTop: 12 }, safeNoteIcon: { color: colors.gold, fontSize: 15 }, safeNoteText: { color: colors.textMuted, flex: 1, fontSize: 11.5, lineHeight: 16 }, fullButton: { minHeight: 52, borderRadius: radius.md, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center', marginTop: 18 }, buttonDisabled: { opacity: 0.4 }, fullButtonText: { color: colors.ink, fontSize: 14, fontWeight: '800' }, authFoot: { color: colors.textDim, fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 14 }, textButton: { alignSelf: 'center', padding: 10, marginTop: 6 }, textButtonLabel: { color: colors.emeraldLight, fontWeight: '800', fontSize: 12 },  authLegal: { color: colors.textDim, fontSize: 10.5, lineHeight: 16, textAlign: 'center', marginTop: 16 },
  authClose: { position: 'absolute', top: 20, left: 24, zIndex: 10, padding: 5 },
  authCloseText: { color: colors.textMuted, fontSize: 24, fontWeight: '800' },
  authShell: { width: '100%', maxWidth: 520, alignSelf: 'center', overflow: 'hidden', borderRadius: radius.xl, backgroundColor: colors.inkCard, borderWidth: 1, borderColor: colors.line },
  authShellWide: { maxWidth: 940, minHeight: 560, flexDirection: 'row' },
  authVisual: { height: 195, backgroundColor: colors.inkElevated, overflow: 'hidden' },
  authVisualWide: { width: '43%', height: 'auto', minHeight: 560 },
  authVisualImage: { width: '100%', height: '100%' },
  authVisualShade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(3, 16, 9, 0.54)' },
  authVisualCopy: { position: 'absolute', right: 20, bottom: 20, left: 20 },
  authPanel: { padding: 20 },
  authPanelWide: { width: '57%', padding: 42, justifyContent: 'center' },
  authModeRow: { flexDirection: 'row', gap: 8, padding: 4, borderRadius: radius.md, backgroundColor: colors.inkElevated, marginBottom: 18 },
  authMode: { flex: 1, minHeight: 35, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  authModeActive: { backgroundColor: colors.emerald },
  authModeText: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },
  authModeTextActive: { color: colors.white },
  welcomeScroll: { flexGrow: 1 },
  welcomeContainer: { flexGrow: 1, width: '100%', maxWidth: 540, alignSelf: 'center', backgroundColor: colors.ink },
  welcomeContainerWide: { maxWidth: 1120, minHeight: 680, flexDirection: 'row', alignItems: 'stretch', backgroundColor: colors.inkCard, borderRadius: radius.xl, overflow: 'hidden', alignSelf: 'center', marginVertical: 24 },
  welcomeImageWrap: { height: 300, overflow: 'hidden', backgroundColor: colors.inkElevated },
  welcomeImageWrapWide: { width: '48%', height: 'auto', minHeight: 680 },
  welcomeImage: { width: '100%', height: '100%' },
  welcomeImageShade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(3, 16, 9, 0.4)' },
  welcomeBrand: { position: 'absolute', top: 24, left: 24, flexDirection: 'row', alignItems: 'center', gap: 9 },
  welcomeLogo: { width: 36, height: 36, borderRadius: 12 },
  welcomeBrandText: { color: colors.white, fontSize: 16, fontWeight: '800' },
  welcomeStep: { position: 'absolute', right: 22, bottom: 18, color: colors.white, fontSize: 11, fontWeight: '800', letterSpacing: 1, backgroundColor: 'rgba(3,16,9,0.55)', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10 },
  welcomeContent: { padding: 24, paddingBottom: 32 },
  welcomeContentWide: { width: '52%', padding: 52, justifyContent: 'center' },
  welcomeEyebrow: { color: colors.gold, fontSize: 10, letterSpacing: 1.1, fontWeight: '800' },
  welcomeTitle: { color: colors.text, fontSize: 33, lineHeight: 40, fontWeight: '800', marginTop: 10 },
  welcomeBody: { color: colors.textMuted, fontSize: 14, lineHeight: 21, marginTop: 13 },
  welcomeProps: { gap: 13, marginTop: 24, marginBottom: 17 },
  welcomeControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  welcomeBack: { minWidth: 60, paddingVertical: 10 },
  welcomeBackDisabled: { opacity: 0.3 },
  welcomeBackText: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },
  welcomeDots: { flexDirection: 'row', gap: 6 },
  welcomeDot: { height: 6, width: 6, borderRadius: 6, backgroundColor: colors.lineStrong },
  welcomeDotActive: { width: 20, backgroundColor: colors.gold },
  welcomeNext: { minWidth: 60, alignItems: 'flex-end', paddingVertical: 10 },
  welcomeNextText: { color: colors.emeraldLight, fontSize: 12, fontWeight: '800' },
  glowButtonWrap: { height: 58, borderRadius: radius.md, overflow: 'hidden', position: 'relative', backgroundColor: colors.inkElevated, marginTop: 4 },
  glowButtonRing: { position: 'absolute', width: 190, height: 190, left: '50%', top: '50%', marginLeft: -95, marginTop: -95, borderWidth: 8, borderColor: 'transparent', borderTopColor: colors.gold, borderRightColor: colors.emeraldLight, borderRadius: 95 },
  glowButtonSpark: { position: 'absolute', top: -3, right: 32, width: 12, height: 12, borderRadius: 12, backgroundColor: colors.white },
  glowButtonCore: { position: 'absolute', top: 3, right: 3, bottom: 3, left: 3, borderRadius: radius.sm, backgroundColor: colors.inkCard, alignItems: 'center', justifyContent: 'center' },
  glowButtonText: { color: colors.gold, fontSize: 14, fontWeight: '800' },
  welcomeGuest: { color: colors.textDim, fontSize: 10.5, lineHeight: 15, textAlign: 'center', marginTop: 14 },
  profileScroll: { padding: spacing.md, paddingBottom: 32 }, profileHero: { flexDirection: 'row', gap: 14, alignItems: 'center', paddingTop: 10 }, profileAvatar: { height: 64, width: 64, borderRadius: 22, backgroundColor: colors.emerald, alignItems: 'center', justifyContent: 'center' }, profileAvatarText: { color: colors.white, fontSize: 24, fontWeight: '800' }, profilePhone: { color: colors.textMuted, fontSize: 12, marginVertical: 5 }, profileStats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, padding: 12, backgroundColor: colors.inkCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line }, profileSection: { marginTop: 24 }, profileCard: { backgroundColor: colors.inkCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: 14, marginTop: 9 }, profileCardTitle: { color: colors.text, fontSize: 13.5, fontWeight: '800' }, profileCardBody: { color: colors.textMuted, fontSize: 11.5, lineHeight: 17, marginTop: 4 }, profileLink: { color: colors.emeraldLight, fontSize: 11.5, fontWeight: '800', marginTop: 10 }, sellerJourney: { flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: colors.inkCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: 14, marginTop: 9 }, sellerJourneyIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.goldSoft }, sellerJourneySymbol: { color: colors.gold, fontSize: 18 }, menuCard: { marginTop: 9, backgroundColor: colors.inkCard, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, overflow: 'hidden' }, menuRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, borderBottomWidth: 1, borderBottomColor: colors.line }, menuLabel: { color: colors.text, fontSize: 13, fontWeight: '700' }, menuValue: { color: colors.textMuted, fontSize: 12 }, sellerOnboardingScroll: { padding: spacing.md, paddingBottom: 32 }, onboardingTitle: { color: colors.text, fontSize: 25, fontWeight: '800', lineHeight: 31, marginTop: 5 }, levelCard: { marginTop: 20, backgroundColor: colors.inkCard, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: 14 }, level: { flexDirection: 'row', minHeight: 88 }, levelRail: { width: 31, alignItems: 'center' }, levelDot: { height: 24, width: 24, borderRadius: 12, backgroundColor: colors.inkCardHigh, alignItems: 'center', justifyContent: 'center', marginTop: 1 }, levelNumber: { color: colors.ink, fontSize: 11, fontWeight: '800' }, levelLine: { flex: 1, width: 2, backgroundColor: colors.lineStrong, marginVertical: 3 }, levelCopy: { flex: 1, paddingBottom: 14 }, levelTitleRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 }, levelTitle: { color: colors.text, fontSize: 13, fontWeight: '800' }, levelStatus: { fontSize: 10.5, fontWeight: '800', textAlign: 'right' }, levelBody: { color: colors.textMuted, fontSize: 11.5, lineHeight: 17, marginTop: 5 }, onboardingNotice: { marginTop: 16, padding: 13, borderRadius: radius.md, backgroundColor: colors.goldSoft }, onboardingNoticeTitle: { color: colors.gold, fontSize: 12.5, fontWeight: '800' }, onboardingNoticeText: { color: colors.textMuted, fontSize: 11.5, lineHeight: 17, marginTop: 4 }, submitted: { marginTop: 18, padding: 15, borderRadius: radius.md, backgroundColor: colors.emeraldSoft, borderWidth: 1, borderColor: 'rgba(90,176,124,0.25)' }, submittedTitle: { color: colors.emeraldLight, fontWeight: '800', fontSize: 14 }, submittedText: { color: colors.textMuted, fontSize: 11.5, lineHeight: 17, marginTop: 4 },
});
