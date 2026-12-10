package dev.smartstudio.cisvia.utils;

/** Quantities accept one decimal separator, never grouping or non-finite values. */
public final class QuantityParser {
  private QuantityParser() {}

  public static double parse(String input) {
    if (input == null || !input.trim().matches("[0-9]+([.,][0-9]+)?"))
      throw new IllegalArgumentException("Invalid quantity");
    double result = Double.parseDouble(input.trim().replace(',', '.'));
    if (!Double.isFinite(result) || result <= 0)
      throw new IllegalArgumentException("Invalid quantity");
    return result;
  }
}
