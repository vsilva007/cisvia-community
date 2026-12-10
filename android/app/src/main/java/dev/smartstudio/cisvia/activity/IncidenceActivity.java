package dev.smartstudio.cisvia.activity;

import static dev.smartstudio.cisvia.utils.Constants.KEY_INCIDENCE_DETAILS;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.view.inputmethod.InputMethodManager;
import android.widget.Button;
import android.widget.EditText;
import dev.smartstudio.cisvia.R;

public class IncidenceActivity extends BaseActivity {

  private EditText detailsEditText;

  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    setContentView(R.layout.activity_incidence);

    detailsEditText = findViewById(R.id.text_incidenceDetails);
    detailsEditText.setOnFocusChangeListener(
        new View.OnFocusChangeListener() {
          @Override
          public void onFocusChange(View v, boolean hasFocus) {
            if (!hasFocus) {
              hideKeyboard(v);
            }
          }
        });

    Button confirmButton = findViewById(R.id.create_incidence_button);
    confirmButton.setOnClickListener(
        new View.OnClickListener() {
          @Override
          public void onClick(View view) {
            closeActivity();
          }
        });
  }

  public void hideKeyboard(View view) {
    InputMethodManager inputMethodManager =
        (InputMethodManager) getSystemService(Activity.INPUT_METHOD_SERVICE);
    inputMethodManager.hideSoftInputFromWindow(view.getWindowToken(), 0);
  }

  public void closeActivity() {
    if (detailsEditText.getText().toString().trim().isEmpty()) {
      detailsEditText.setError(getString(R.string.error_field_required));
      detailsEditText.requestFocus();
      return;
    }
    Intent intent = new Intent();
    intent.putExtra(KEY_INCIDENCE_DETAILS, detailsEditText.getText().toString().trim());
    setResult(RESULT_OK, intent);
    this.finish();
  }

  @Override
  public void onBackPressed() {
    super.onBackPressed();
    setResult(RESULT_CANCELED);
  }

  @Override
  public void finish() {
    super.finish();
    overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out);
  }
}
