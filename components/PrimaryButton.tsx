import { Pressable, Text, ActivityIndicator, type PressableProps } from "react-native";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost";
  loading?: boolean;
  disabled?: boolean;
} & Omit<PressableProps, "onPress" | "children">;

export function PrimaryButton({ label, onPress, variant = "primary", loading, disabled, ...rest }: Props) {
  const base = "rounded-full px-5 h-12 flex-row items-center justify-center";
  const styles =
    variant === "primary"
      ? "bg-amber-500 active:bg-amber-400"
      : variant === "secondary"
      ? "bg-stone-100 active:bg-stone-200 border border-stone-200"
      : "bg-transparent active:bg-stone-100";
  const textStyles =
    variant === "primary"
      ? "text-amber-950 font-semibold"
      : variant === "ghost"
      ? "text-stone-700 font-medium"
      : "text-stone-900 font-semibold";

  const isDisabled = !!(loading || disabled);

  return (
    <Pressable
      onPress={isDisabled ? undefined : onPress}
      className={`${base} ${styles} ${isDisabled ? "opacity-50" : ""}`}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" ? "#451A03" : "#1C1917"} />
      ) : (
        <Text className={textStyles}>{label}</Text>
      )}
    </Pressable>
  );
}
