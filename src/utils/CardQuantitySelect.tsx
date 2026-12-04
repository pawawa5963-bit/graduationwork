interface CardQuantitySelectProps {
  value: number;
  onChange: (quantity: number) => void;
  maxPreset?: number;
  id?: string;
}

export function CardQuantitySelect({
  value,
  onChange,
  maxPreset = 60,
  id = 'card-quantity',
}: CardQuantitySelectProps) {
  // 1 〜 maxPreset の配列を生成（デフォルトは 1〜99）
  const options = Array.from({ length: maxPreset }, (_, i) => i + 1);

  // maxPreset を超える値が渡された場合も選択肢として表示できるようにする
  const hasCustomValue = value > maxPreset;

  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="select select-bordered select-sm w-17"
      aria-label="カードの枚数"
    >
      {options.map((num) => (
        <option key={num} value={num}>
          {num}枚
        </option>
      ))}
      {hasCustomValue && <option value={value}>{value}枚</option>}
    </select>
  );
}
