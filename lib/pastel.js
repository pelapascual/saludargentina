// Colores pastel suaves para recuadros (especialidades, zonas, servicios). Se usan en orden.
export const PASTELES = [
  "bg-[#E8F5EE] border-[#CDEBDB] dark:bg-[#12261E] dark:border-[#1E3B2F]",
  "bg-[#E7F2FA] border-[#CCE3F3] dark:bg-[#10222F] dark:border-[#1B3547]",
  "bg-[#FBF0E4] border-[#F2DFC8] dark:bg-[#2A2016] dark:border-[#40311F]",
  "bg-[#F1ECF8] border-[#E0D6F0] dark:bg-[#1F1A2B] dark:border-[#302842]",
  "bg-[#FBEAEC] border-[#F2D3D7] dark:bg-[#2A1719] dark:border-[#402326]",
  "bg-[#EEF3E3] border-[#DCE6C7] dark:bg-[#1C2414] dark:border-[#2C381F]",
  "bg-[#E6F4F4] border-[#C9E6E6] dark:bg-[#102525] dark:border-[#1B3939]",
  "bg-[#FAF5DF] border-[#EFE5BE] dark:bg-[#27240F] dark:border-[#3B3618]"
];
export const pastel = (i) => PASTELES[i % PASTELES.length];
