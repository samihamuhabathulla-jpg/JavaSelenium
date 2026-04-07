package HandlingMultipleWindows;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.interactions.Actions;

public class WebElementActions {

    public static void main(String[] args) {

        WebDriver driver = new ChromeDriver();
        driver.manage().window().maximize();

        driver.get("https://omayo.blogspot.com/");
        WebElement blogsmenuElement = driver.findElement(By.id("blogsmenu"));

        Actions action = new Actions(driver);

        action.moveToElement(blogsmenuElement).perform();

        WebElement option2 = driver.findElement(By.xpath("//span[text()='SeleniumByArun']"));

        action.moveToElement(option2).click().perform();

        action.contextClick(blogsmenuElement).perform();

        System.out.println("Mouse actions performed successfully!");

        driver.quit();
    }
}