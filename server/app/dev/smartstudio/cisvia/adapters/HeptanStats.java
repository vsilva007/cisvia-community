package dev.smartstudio.cisvia.adapters;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class HeptanStats {
	private int countTotalData;
	private int countNotInformedData;

	public HeptanStats(int countTotalData, int countNotInformedData) {
		this.countTotalData = countTotalData;
		this.countNotInformedData = countNotInformedData;
	}

	@Override
	public String toString() {
		return "HeptanStats{" + "countTotalData=" + countTotalData + ", countNotInformedData=" + countNotInformedData + '}';
	}
}
