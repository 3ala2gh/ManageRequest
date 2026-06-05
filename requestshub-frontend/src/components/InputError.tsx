type Props = {
  text: string;
};

export default function InputError({ text }: Props) {
  return <span className="text-red-500 text-sm">{text}</span>;
}
