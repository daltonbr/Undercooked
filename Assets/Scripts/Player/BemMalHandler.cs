using UnityEngine;
using UnityEngine.Assertions;
using System.IO;
using System;
using System.Collections.Generic;
using Undercooked.UI;
using UnityEngine.UI;

namespace Undercooked
{
    public class BemMalHandler : MonoBehaviour
    {
         [SerializeField] private Slider sliderBom;
         [SerializeField] private Slider sliderMal;

        void Awake()
        {
            Assert.IsNotNull(sliderBom);
            Assert.IsNotNull(sliderMal);
        }

        private void Start()
        {
            Debug.Log("[BemMalHandler] Open BemMal Panel.");
            Time.timeScale = 1;
            //  Rect bounds = new Rect(0, 0, Screen.width/2, Screen.height);

        }

        public void SendBemMalToDatabase()
        {
            Debug.Log("sliderBom.value: " + sliderBom.value);
            Debug.Log("sliderMal.value: " + sliderMal.value);
            //DatabaseToCsv.GetInstance().set(this.arousalValue, this.valenceValue);
            MenuPanelUI.SendBemMalToDatabase(sliderBom.value,sliderMal.value);
        }

/*
        public int calculateX_Sam(float rawValue)
        {
            float minY = 500;
            float maxY = 1400;
            float fixedValue = ((rawValue - minY) / (maxY - minY)) * 100;
            fixedValue = fixedValue / 10; // 10 spcaes
            if (fixedValue < 1) fixedValue = 1;
            if (fixedValue > 9) fixedValue = 9;
            return Convert.ToInt32(fixedValue);
        }
 */
 
    }
}
