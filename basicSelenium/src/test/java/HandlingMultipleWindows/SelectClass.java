package HandlingMultipleWindows;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.Select;

public class SelectClass {
    public static void main(String[] args) throws InterruptedException {
         WebDriver driver = new ChromeDriver();
        driver.manage().window().maximize();
        driver.get("https://demoqa.com/select-menu");
        Select dropdown = new Select(driver.findElement(By.id("oldSelectMenu")));
        dropdown.selectByVisibleText("Purple");
        Thread.sleep(2000);
        dropdown.selectByValue("3");   
        Thread.sleep(2000);

        dropdown.selectByIndex(5);     
        Thread.sleep(2000);
        driver.quit();
    }
}