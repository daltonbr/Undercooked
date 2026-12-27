
using System.Collections;
using Lean.Transition;
using Undercooked.Player;
using UnityEngine;
using UnityEngine.Assertions;

namespace Undercooked.Managers
{
    public class CameraManager : MonoBehaviour
    {
        [SerializeField] private Unity.Cinemachine.CinemachineVirtualCamera virtualCamera1;
        [SerializeField] private Unity.Cinemachine.CinemachineVirtualCamera virtualCamera2;
        [SerializeField] private Unity.Cinemachine.CinemachineVirtualCamera dollyCamera;
        [SerializeField] private Transform dollyCameraTarget;

        private const float TransitionDelayInSeconds = 0.75f;
        [SerializeField] private ParticleSystem starGlowParticleSystem;

        private Transform _particleSystemTransform;
        private Transform _avatar1;
        private Transform _avatar2;
        private InputController.PlayerControllerIndex _lastActivatedPlayerController;
        
        private void Awake()
        {
            #if UNITY_EDITOR
                Assert.IsNotNull(starGlowParticleSystem);
            #endif
            
            starGlowParticleSystem.Play();
            _particleSystemTransform = starGlowParticleSystem.transform;
            _avatar1 = virtualCamera1?.Follow;
            _avatar2 = virtualCamera2?.Follow;
            if (_avatar1)
                _particleSystemTransform.position = _avatar1.position;
        }

        // TEMP DEBUG [CamDebug]: remover depois da investigação do bug da câmera.
        private void Start()
        {
            StartCoroutine(LogCameraStateForDebug());
        }

        // TEMP DEBUG [CamDebug]: registra o estado das câmeras a cada segundo durante 30 s.
        private IEnumerator LogCameraStateForDebug()
        {
            for (int i = 0; i < 30; i++)
            {
                var brain = Camera.main != null ? Camera.main.GetComponent<Unity.Cinemachine.CinemachineBrain>() : null;
                var live = brain != null && brain.ActiveVirtualCamera != null ? brain.ActiveVirtualCamera.Name : "none";
                var blending = brain != null && brain.IsBlending;
                Debug.Log($"[CamDebug] t={Time.realtimeSinceStartup:F1}s timeScale={Time.timeScale} live={live} blending={blending} vcam1={virtualCamera1.gameObject.activeInHierarchy} vcam2={virtualCamera2.gameObject.activeInHierarchy} dolly={dollyCamera.gameObject.activeInHierarchy} dollyTarget={dollyCameraTarget.gameObject.activeInHierarchy}");
                yield return new WaitForSecondsRealtime(1f);
            }
        }

        public void FocusFirstPlayer()
        {
            Debug.Log($"[CamDebug] FocusFirstPlayer chamado t={Time.realtimeSinceStartup:F1}s timeScale={Time.timeScale}");
            SwitchFocus(InputController.PlayerControllerIndex.First);
        }

        private void SwitchFocus(InputController.PlayerControllerIndex playerControllerIndex)
        {
            dollyCamera.gameObject.SetActive(false);
            dollyCameraTarget.gameObject.SetActive(false);
          //  Debug.Log("[CameraManager] SwitchFocus: "+playerControllerIndex);
        
            switch (playerControllerIndex)
            {
                case InputController.PlayerControllerIndex.First:
                   // if (_lastActivatedPlayerController != InputController.PlayerControllerIndex.None)
                  //  {
                    MoveStarParticle(_avatar2, _avatar1, TransitionDelayInSeconds);
                   // }
                    virtualCamera1.gameObject.SetActive(true);
                    virtualCamera2.gameObject.SetActive(false);
                    break;
               /* case InputController.PlayerControllerIndex.Second:
                    if (_lastActivatedPlayerController != InputController.PlayerControllerIndex.None)
                    {
                        MoveStarParticle(_avatar1, _avatar2, TransitionDelayInSeconds);
                    }
                    virtualCamera1.gameObject.SetActive(false);
                    virtualCamera2.gameObject.SetActive(true);
                    break;*/
                default:
                    Debug.LogWarning("[CameraManager] Unexpected player controller index", this);
                    break;
            }
            _lastActivatedPlayerController = playerControllerIndex;
        }

        internal void SwitchDollyCamera()
        {
            _lastActivatedPlayerController = InputController.PlayerControllerIndex.None;
            Debug.Log($"[CamDebug] SwitchDollyCamera chamado t={Time.realtimeSinceStartup:F1}s");
            
            virtualCamera1.gameObject.SetActive(false);
            virtualCamera2.gameObject.SetActive(false);
            dollyCamera.gameObject.SetActive(true);
            dollyCameraTarget.gameObject.SetActive(true);
        }
        
        private void MoveStarParticle(Transform from, Transform to, float delayInSeconds = 1f)
        {
            starGlowParticleSystem.Play();
            _particleSystemTransform.position = from.position;
            _particleSystemTransform
                .positionTransition(to.position, delayInSeconds, LeanEase.Smooth);
        }
    }
}
