package dev.smartstudio.cisvia.activity;

import static dev.smartstudio.cisvia.utils.Constants.KEY_LOGIN;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.google.android.material.appbar.MaterialToolbar;
import dev.smartstudio.cisvia.R;
import dev.smartstudio.cisvia.api.Login;

public abstract class BaseActivity extends AppCompatActivity {
  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
    WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView())
        .setAppearanceLightStatusBars(true);
    WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView())
        .setAppearanceLightNavigationBars(true);
  }

  @Override
  public void setContentView(int resource) {
    super.setContentView(resource);
    View root = ((android.view.ViewGroup) findViewById(android.R.id.content)).getChildAt(0);
    ViewCompat.setOnApplyWindowInsetsListener(
        root,
        (view, insets) -> {
          Insets bars =
              insets.getInsets(
                  WindowInsetsCompat.Type.systemBars()
                      | WindowInsetsCompat.Type.displayCutout()
                      | WindowInsetsCompat.Type.ime());
          if (view instanceof androidx.drawerlayout.widget.DrawerLayout) {
            android.view.ViewGroup drawer = (android.view.ViewGroup) view;
            for (int i = 0; i < drawer.getChildCount(); i++)
              drawer.getChildAt(i).setPadding(bars.left, bars.top, bars.right, bars.bottom);
          } else view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
          return WindowInsetsCompat.CONSUMED;
        });
    ViewCompat.requestApplyInsets(root);
    MaterialToolbar toolbar = findViewById(R.id.toolbar);
    if (toolbar != null)
      toolbar.setNavigationOnClickListener(view -> getOnBackPressedDispatcher().onBackPressed());
  }

  protected Login requireLogin() {
    Login login = (Login) getIntent().getSerializableExtra(KEY_LOGIN);
    if (login == null || login.getId() == null || login.getId().trim().isEmpty()) {
      startActivity(
          new Intent(this, LoginActivity.class)
              .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK));
      finish();
      return null;
    }
    return login;
  }
}
