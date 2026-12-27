using Undercooked.Model;
using UnityEngine;
using Undercooked; 

namespace Undercooked 
{
    
    [CreateAssetMenu(fileName = "AssistentData", menuName = "AssistentData", order = 1)]

public class AssistentModel : ScriptableObject
{
    
    public string Nickname; 

    public PersonalityType personality;
    
    public float movementSpeed = 1f;

    public float probalityToSleep = 0.3f;

    public int AssistentIndex; 

    [SerializeField] private int _gamesAvailable;
  
    public int getGameAvailable()
    {
     //  Debug.Log("getGameAvailable: "+ MainDatabase.LifeManager.GetInstance().GetLives(this.AssistentIndex).ToString());
        return MainDatabase.LifeManager.GetInstance().GetLives(this.AssistentIndex); 
    }

    public void reduceOneGame(){
       if (this.getGameAvailable() > 0)
       {
            MainDatabase.LifeManager.GetInstance().reduceOneGame(this.AssistentIndex);
       }
    } 


    public string getMyData(){
        return this.Nickname+";"+this.movementSpeed+";"+
        (this.probalityToSleep*100).ToString()+";"+
        this.personality.ToString()+";";
    } 

    public bool nextShouldHelp(){
        int randomIndex = Random.Range(0, 100);
        Debug.Log("[Assistant] % to Sleep: "+this.probalityToSleep);

   
         Debug.Log("[Assistant] @getAssistantModel "+this.getMyData());
      //  if (this._assistant.Nickname)
   
        // randomIndex is 0..99 (100 values). Sleep on 0..(100p - 1) -> exactly p.
        // The old test (randomIndex > p*100) slept on 0..100p, i.e. p + 0.01 (e.g. 61% instead of 60%).
        // RoundToInt avoids float noise (0.6f * 100 = 60.0000024).
        bool willHelp = false;
        if (randomIndex >= Mathf.RoundToInt(this.probalityToSleep * 100))
            willHelp = true;

        Debug.Log("[Assistant] Will the Assistant Help? "+willHelp);
        return willHelp;
    }
        
    public ResponseType getFaceBasedPersona()
    { 
        ResponseType response;

        switch (personality)
        {
            case PersonalityType.Good:
                response = ResponseType.Happy;
                break;
            case PersonalityType.Neutral:
                response = ResponseType.Confused;
                break;
            case PersonalityType.Bad:
                response = ResponseType.Angry;
                break;
            default:
                response = ResponseType.Angry;
                break;
        }
        return response; 
    }
        

}
}