package dev.smartstudio.cisvia.utils;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import org.json.JSONObject;

/** Device-bound encryption. A restored backup cannot decrypt credentials on another device. */
public final class CredentialStore {
  private static final String ALIAS = "dev.smartstudio.cisvia.credentials";
  private final SharedPreferences preferences;

  public CredentialStore(Context context) {
    preferences = context.getSharedPreferences("cisvia_credentials", Context.MODE_PRIVATE);
    context.getSharedPreferences(Constants.USER_PREFS, Context.MODE_PRIVATE).edit().clear().apply();
  }

  private SecretKey key() throws Exception {
    KeyStore store = KeyStore.getInstance("AndroidKeyStore");
    store.load(null);
    if (store.containsAlias(ALIAS)) return (SecretKey) store.getKey(ALIAS, null);
    KeyGenerator generator =
        KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
    generator.init(
        new KeyGenParameterSpec.Builder(
                ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .build());
    return generator.generateKey();
  }

  public boolean save(String username, String password) {
    try {
      JSONObject credentials = new JSONObject().put("username", username).put("password", password);
      Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
      cipher.init(Cipher.ENCRYPT_MODE, key());
      String blob =
          Base64.encodeToString(cipher.getIV(), Base64.NO_WRAP)
              + ":"
              + Base64.encodeToString(
                  cipher.doFinal(credentials.toString().getBytes(StandardCharsets.UTF_8)),
                  Base64.NO_WRAP);
      preferences.edit().putString("encrypted", blob).apply();
      return true;
    } catch (Exception error) {
      clear();
      return false;
    }
  }

  public String[] read() {
    try {
      String blob = preferences.getString("encrypted", null);
      if (blob == null) return null;
      String[] parts = blob.split(":");
      Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
      cipher.init(
          Cipher.DECRYPT_MODE,
          key(),
          new GCMParameterSpec(128, Base64.decode(parts[0], Base64.NO_WRAP)));
      JSONObject credentials =
          new JSONObject(
              new String(
                  cipher.doFinal(Base64.decode(parts[1], Base64.NO_WRAP)), StandardCharsets.UTF_8));
      return new String[] {credentials.getString("username"), credentials.getString("password")};
    } catch (Exception error) {
      clear();
      return null;
    }
  }

  public void clear() {
    preferences.edit().clear().apply();
  }
}
