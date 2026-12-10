package dev.smartstudio.cisvia.utils;

import dev.smartstudio.cisvia.pojos.Geofence;

public class GeofenceUtils {
	public static boolean isInside(double latitude, double longitude, Geofence geofence) {
		final int R = 6371000; // m
		final double dLat = Math.toRadians(latitude - geofence.getLatitude());
		final double dLon = Math.toRadians(longitude - geofence.getLongitude());
		final double lat1 = Math.toRadians(geofence.getLatitude());
		final double lat2 = Math.toRadians(latitude);
		final double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
		final double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
		final double d = R * c;
		// System.out.println("target: " + target.getTitle());
		// System.out.println("distancia: " + d);
		return d <= geofence.getRadius();
	}

	public static double distance(double latitude, double longitude, Geofence geofence) {
		final int R = 6371000; // m
		final double dLat = Math.toRadians(latitude - geofence.getLatitude());
		final double dLon = Math.toRadians(longitude - geofence.getLongitude());
		final double lat1 = Math.toRadians(geofence.getLatitude());
		final double lat2 = Math.toRadians(latitude);
		final double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
		final double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
		final double d = R * c;
		return d;
	}
}
