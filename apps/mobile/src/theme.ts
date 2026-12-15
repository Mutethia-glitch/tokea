/** Consumer mobile design tokens: one consistent, accessible purple system. */
export const colors = {
  brand: "#7444D8",
  brandDark: "#5833B9",
  brandSoft: "#F0EAFE",
  brandPale: "#F8F4FF",
  background: "#F8F7FB",
  card: "#FFFFFF",
  surface: "#F3F0F8",
  ink: "#221B35",
  text: "#282235",
  muted: "#777386",
  subtle: "#9A95A8",
  border: "#EAE6F2",
  borderStrong: "#DCD5E9",
  success: "#208460",
  successSoft: "#EAF8F1",
  warning: "#A56A27",
  warningSoft: "#FFF5E7",
  danger: "#BD4A62",
  night: "#2A2049",
  night2: "#52378E",
} as const;

// One spacing scale, in density-independent points.
export const space={xs:4,sm:8,md:12,lg:16,xl:20,section:24,pageEnd:32} as const;
export const layout={
  maxWidth:490,contentPadding:space.lg,contentTop:space.lg,
  cardRadius:20,cardPadding:space.lg,cardGap:space.lg,sectionGap:space.section,
  controlRadius:14,controlHeight:52,tapHeight:44,fieldGap:space.sm,
  chipGap:space.sm,scrollBottom:space.pageEnd,
} as const;
export const fieldStyle={
  minHeight:layout.controlHeight,borderWidth:1,borderColor:colors.borderStrong,
  borderRadius:layout.controlRadius,backgroundColor:colors.card,color:colors.ink,
  fontSize:15,paddingHorizontal:space.lg,paddingVertical:space.md,
} as const;
