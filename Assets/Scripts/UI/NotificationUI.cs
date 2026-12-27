using System.Threading.Tasks;
using TMPro;
using UnityEngine;
using UnityEngine.Assertions;

namespace Undercooked.UI
{
    public class NotificationUI : MonoBehaviour
    {
        private static TextMeshProUGUI _text;
        
        private void Awake()
        {
            _text = GetComponentInChildren<TextMeshProUGUI>();
            
            #if UNITY_EDITOR
                Assert.IsNotNull(_text);
            #endif
        }

        public static async Task DisplayCenterNotificationAsync(
            string textToDisplay, Color outlineColor, float timeToDisplayInSeconds = 2f)
        {

            // The static reference can point to a destroyed text from a previous scene.
            if (_text == null)
            {
                Debug.LogWarning("[NotificationUI] Text reference was destroyed; looking it up again.");
                _text = FindAnyObjectByType<NotificationUI>()?.GetComponentInChildren<TextMeshProUGUI>(true);
            }

            _text.text = textToDisplay;
            _text.outlineColor = outlineColor;
            await Awaitable.WaitForSecondsAsync(timeToDisplayInSeconds);
            _text.text = string.Empty;
        }
    }
    
}
