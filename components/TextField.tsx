import { TextInput, View, Text, type TextInputProps } from "react-native";

type Props = {
  label?: string;
  hint?: string;
  error?: string | null;
} & TextInputProps;

export function TextField({ label, hint, error, className = "", ...rest }: Props) {
  return (
    <View className="gap-1.5">
      {label && <Text className="text-sm font-medium text-stone-700">{label}</Text>}
      <TextInput
        placeholderTextColor="#A8A29E"
        className={`bg-white border border-stone-200 rounded-xl px-3.5 h-12 text-base text-stone-900 ${className}`}
        {...rest}
      />
      {hint && !error && <Text className="text-xs text-stone-500">{hint}</Text>}
      {error && <Text className="text-xs text-red-600">{error}</Text>}
    </View>
  );
}
