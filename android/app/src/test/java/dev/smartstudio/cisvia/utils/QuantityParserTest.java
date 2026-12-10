package dev.smartstudio.cisvia.utils;

import static org.junit.Assert.*;

import org.junit.Test;

public class QuantityParserTest {
  @Test
  public void acceptsIntegerAndBothDecimalSeparators() {
    assertEquals(32000, QuantityParser.parse("32000"), 0);
    assertEquals(1250.75, QuantityParser.parse("1250,75"), 0);
    assertEquals(1250.75, QuantityParser.parse(" 1250.75 "), 0);
  }

  @Test
  public void rejectsMissingNonPositiveAmbiguousAndNonFiniteQuantities() {
    for (String value :
        new String[] {
          null,
          "",
          " ",
          "0",
          "0,00",
          "-5",
          "NaN",
          "Infinity",
          "1e5",
          "1,2.3",
          "1.234,56",
          "1 000",
          "12,",
          ".5",
          "abc",
          "9".repeat(400)
        }) {
      assertThrows(
          "Invalid quantity accepted: " + value,
          IllegalArgumentException.class,
          () -> QuantityParser.parse(value));
    }
  }
}
