package HandlingMultipleWindows;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import java.time.Duration;

public class SelectClassLocate {
	    public static void main(String[] args) {

	        WebDriver driver = new ChromeDriver();
	        driver.manage().window().maximize();

	        driver.get("https://www.leafground.com/select.xhtml"); 

	        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
	        WebElement dropdown = wait.until(
	        ExpectedConditions.elementToBeClickable(By.xpath("//input[@placeholder='Choose Course']")));
	        dropdown.click();
	        dropdown.sendKeys("Selenium");
	        dropdown.click();
            WebElement option = wait.until( ExpectedConditions.visibilityOfElementLocated(By.xpath("//ul//li[contains(text(),'Selenium WebDriver')]")));
            option.click();

	        System.out.println("Selected Selenium WebDriver");
	        
	        WebElement[] options = null;
			for (WebElement option1 : options) {
	            String text = option1.getText();
	            System.out.println(text); 

	            if (text.equalsIgnoreCase("Selenium WebDriver")) {
	                option1.click();
	                break; 
	            }
	        }

	        System.out.println("Selection done!");
	    }
	

	    }
	

