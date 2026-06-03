import "./Home.scss";
import { Helmet } from "react-helmet-async";

export default function Home() {
   

    return (
        <>
           <div class="exam-container">
    <iframe src="https://docs.google.com/forms/d/e/1FAIpQLSeI7s47QTRb23awT4SWOYj-VkWiL_wqhZbzsaXqmoZGJoB1ow/viewform?embedded=true" 
            width="100%" 
            height="1000" 
            frameborder="0" 
            marginheight="0" 
            marginwidth="0"
            style="border: none; border-radius: 8px;">
        Loading…
    </iframe>
</div>

<style>
`
/* Ab apni website ka color match karne ke liye trick */
.exam-container {
    max-width: 800px;
    margin: 30px auto;
    padding: 10px;
    background-color: #cc6000;
    background-image: linear-gradient(135deg, rgba(204, 96, 0, 0.95) 0%, rgba(255, 121, 0, 0.92) 50%, rgba(255, 191, 0, 0.9) 100%), repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(255, 255, 255, 0.03) 40px, rgba(255, 255, 255, 0.03) 80px);
    border-radius: 12px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}``
</style>
        </>
    );
}


---

### Step 2: Website me matching color kaise karein? (The CSS Trick)

Google Form ke background ko hum default nahi chodenge. Use website ke sath match karne ke liye ye code apne `exam.html` page me dalo:

```html
<div class="exam-container">
    <!-- Jo Google Form ka code copy kiya tha use yahan paste karo, bas width="100%" kar dena -->
    <iframe src="https://docs.google.com/forms/d/e/1FAIpQLSeI7s47QTRb23awT4SWOYj-VkWiL_wqhZbzsaXqmoZGJoB1ow/viewform?embedded=true" 
            width="100%" 
            height="1000" 
            frameborder="0" 
            marginheight="0" 
            marginwidth="0"
            style="border: none; border-radius: 8px;">
        Loading…
    </iframe>
</div>

<style>
/* Ab apni website ka color match karne ke liye trick */
.exam-container {
    max-width: 800px;
    margin: 30px auto;
    padding: 10px;
    background-color: #cc6000;
    background-image: linear-gradient(135deg, rgba(204, 96, 0, 0.95) 0%, rgba(255, 121, 0, 0.92) 50%, rgba(255, 191, 0, 0.9) 100%), repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(255, 255, 255, 0.03) 40px, rgba(255, 255, 255, 0.03) 80px);
    border-radius: 12px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}
</style>